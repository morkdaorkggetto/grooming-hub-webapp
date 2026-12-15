import { supabase, getCurrentUser } from '../../../shared/supabase/client';
import { PILOT_TENANT_SLUG } from '../../../shared/tenant/config';
import { APPOINTMENT_CAPACITY_MESSAGE } from '../../../shared/tenant/workstationCapacity';
import { currentAlternativeResponse } from '../../customer/lib/appointmentResponses';
import { DEMO_MODE, DEMO_WRITE_BLOCK_MESSAGE } from './demoMode';
import { getFileExtensionFromName, getSafeImageMimeType } from './imageFiles';

const CLIENT_PHOTOS_BUCKET = 'client-photos';
const PET_AVATARS_BUCKET = 'pet-avatars';
const PROMOTION_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const PROMOTION_IMAGE_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
]);
const APPOINTMENT_STATUSES = ['scheduled', 'completed', 'cancelled', 'no_show'];
const ACQUISITION_SOURCES = ['manual', 'whatsapp', 'qr'];
const CUSTOMER_RELATIONSHIP_STATUSES = ['lead', 'contacted', 'active', 'archived'];
const REWARD_POINT_REASONS = ['visit', 'manual', 'promotion', 'redeem', 'correction'];
const AWARDED_FIDELITY_TIERS = ['bronze', 'silver', 'gold'];
const PROFILE_ROLES = ['operator', 'customer'];
const APPROVAL_STATUSES = ['pending', 'approved', 'rejected'];
const APPOINTMENT_SOURCES = ['operator', 'customer'];
const STAFF_ROLES = ['owner', 'staff'];
export const RECENT_WITHDRAWN_REQUEST_DAYS = 5;
const PUBLIC_APP_URL = (import.meta.env.VITE_PUBLIC_APP_URL || '').trim();

const PET_SELECT = `*, staff_notes:pet_staff_notes(notes), customer:customers(id, tenant_id, user_id, first_name, last_name, email, phone, marketing_opt_in, acquisition_source, relationship_status, created_at, updated_at, staff_notes:customer_staff_notes(notes)), visits(id, pet_id, tenant_id, appointment_id, service_id, date, treatments, issues, financials:visit_financials(cost, discount_percent), photo_url, created_at, updated_at, service:services(id, name))`;
const APPOINTMENT_SELECT = `id, user_id, pet_id, tenant_id, scheduled_at, duration_minutes, status, approval_status, appointment_source, requested_by_customer_id, notes, external_calendar, service_id, created_at, updated_at, service:services(id, name, duration_minutes), pet:pets(id, tenant_id, customer_id, owner_user_id, name, breed, photo_url, no_show_score, is_blacklisted, customer:customers(id, user_id, first_name, last_name, email, phone))`;
const APPOINTMENT_REQUEST_SELECT = `id, tenant_id, customer_user_id, pet_id, service_id, desired_date, time_preference, coat_condition_codes, coat_condition_notes, declared_pet_age, status, appointment_id, withdrawn_at, staff_responded_at, proposed_alternatives, alternatives_round, chosen_date, chosen_time, chosen_time_preference, customer_response, customer_responded_at, created_at, updated_at, service:services(id, name, duration_minutes), appointment:appointments(id, scheduled_at, duration_minutes, status, approval_status), pet:pets(id, tenant_id, customer_id, owner_user_id, name, breed, photo_url, no_show_score, is_blacklisted, birth_date, customer:customers(id, user_id, first_name, last_name, email, phone))`;
const CALENDAR_VISIT_SELECT = `id, pet_id, tenant_id, appointment_id, date, treatments, issues, financials:visit_financials(cost, discount_percent), created_at, updated_at, pet:pets(id, tenant_id, customer_id, owner_user_id, name, breed, photo_url, no_show_score, is_blacklisted, customer:customers(id, user_id, first_name, last_name, email, phone))`;
const CALENDAR_PET_SELECT = `id, tenant_id, customer_id, owner_user_id, name, breed, photo_url, no_show_score, is_blacklisted, customer:customers(id, user_id, first_name, last_name, email, phone)`;
const PROMOTION_SELECT = 'id, tenant_id, title, body, image_url, valid_from, valid_to, cta_label, cta_url, display_order, is_active, created_at';

const generateId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const generateInviteToken = () =>
  `ghi_${
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 28)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 18)}`
  }`;

const assertDemoWriteAllowed = () => {
  if (DEMO_MODE) throw new Error(DEMO_WRITE_BLOCK_MESSAGE);
};

const getPublicAppOrigin = () =>
  PUBLIC_APP_URL ? PUBLIC_APP_URL.replace(/\/+$/, '') : window.location.origin;

const relation = (value) => (Array.isArray(value) ? value[0] || null : value || null);

const mapVisit = (row) => ({ ...row, ...relation(row.financials) });

export const APPOINTMENT_REQUEST_STAFF_ACTION = Object.freeze({
  NEEDS_RESPONSE: 'needs_response',
  WAITING_CUSTOMER: 'waiting_customer',
  NEEDS_BOOKING: 'needs_booking',
});

export const getAppointmentRequestStaffAction = (request) => {
  if (request?.request_kind === 'legacy') return APPOINTMENT_REQUEST_STAFF_ACTION.NEEDS_RESPONSE;
  const response = currentAlternativeResponse(request);
  if (response === 'accepted') return APPOINTMENT_REQUEST_STAFF_ACTION.NEEDS_BOOKING;
  if (response === 'declined') return APPOINTMENT_REQUEST_STAFF_ACTION.NEEDS_RESPONSE;
  if (request?.proposed_alternatives?.length) return APPOINTMENT_REQUEST_STAFF_ACTION.WAITING_CUSTOMER;
  return APPOINTMENT_REQUEST_STAFF_ACTION.NEEDS_RESPONSE;
};

const withAppointmentRequestStaffAction = (request) => ({
  ...request,
  staff_action: getAppointmentRequestStaffAction(request),
});

export const summarizePendingAppointmentRequests = (requests = []) => {
  const needsResponse = [];
  const waitingCustomer = [];
  const needsBooking = [];
  requests.forEach((request) => {
    if (request.staff_action === APPOINTMENT_REQUEST_STAFF_ACTION.NEEDS_BOOKING) {
      needsBooking.push(request);
    } else if (request.staff_action === APPOINTMENT_REQUEST_STAFF_ACTION.WAITING_CUSTOMER) {
      waitingCustomer.push(request);
    } else {
      needsResponse.push(request);
    }
  });
  const actionable = [...needsBooking, ...needsResponse];
  return {
    needsResponse,
    waitingCustomer,
    needsBooking,
    actionable,
    counts: {
      needsResponse: needsResponse.length,
      waitingCustomer: waitingCustomer.length,
      needsBooking: needsBooking.length,
      actionable: actionable.length,
      total: requests.length,
    },
  };
};

const customerName = (customer) =>
  [customer?.first_name, customer?.last_name].filter(Boolean).join(' ').trim();

const splitCustomerName = (value) => {
  const parts = String(value || '').trim().split(/\s+/).filter(Boolean);
  return parts.length < 2
    ? { firstName: parts[0] || '', lastName: null }
    : { firstName: parts.slice(0, -1).join(' '), lastName: parts.at(-1) };
};

const normalizePhoneIt = (value) => {
  const clean = String(value || '').trim().replace(/[\s\-()./]/g, '');
  if (!clean || clean.startsWith('+')) return clean;
  if (clean.startsWith('00') && clean.length >= 12) return `+${clean.slice(2)}`;
  if (clean.startsWith('39') && clean.length >= 11) return `+${clean}`;
  return `+39${clean}`;
};

const throwAppointmentWriteError = (error, fallback) => {
  if (error?.details === 'GH112_APPOINTMENT_IN_FUTURE') {
    throw new Error('Questo appuntamento è di un giorno che non è ancora arrivato.');
  }
  if (
    error?.details === 'GH37_APPOINTMENT_CAPACITY' ||
    /postazioni sono tutte occupate/i.test(error?.message || '')
  ) {
    throw new Error(APPOINTMENT_CAPACITY_MESSAGE);
  }
  throw new Error(`${fallback}: ${error?.message || 'errore sconosciuto'}`);
};

const throwAppointmentDeleteError = (error) => {
  const messages = {
    GH58_APPOINTMENT_COMPLETED: 'Un appuntamento completato conserva una lavorazione vera e non si può annullare.',
    GH58_APPOINTMENT_NO_SHOW: 'Prima usa «Annulla assenza», poi potrai annullare l’appuntamento.',
    GH58_APPOINTMENT_CUSTOMER_SOURCE: 'Questo appuntamento nasce da una richiesta del cliente: annullalo dalla sua scheda.',
    GH58_APPOINTMENT_VISIT_LINKED: 'Questo appuntamento ha una lavorazione collegata e non si può annullare.',
  };
  if (messages[error?.details]) throw new Error(messages[error.details]);
  throw new Error(`Non riesco ad annullare l'appuntamento: ${error?.message || 'errore sconosciuto'}`);
};

const mapPet = (row) => {
  if (!row) return null;
  const rawCustomer = relation(row.customer);
  const customerStaffNotes = relation(rawCustomer?.staff_notes)?.notes || null;
  const customer = rawCustomer
    ? { ...rawCustomer, operator_notes: customerStaffNotes }
    : null;
  const internalNotes = relation(row.staff_notes)?.notes || null;
  const visits = (row.visits || []).map(mapVisit).sort((a, b) =>
    String(b.date || '').localeCompare(String(a.date || ''))
  );
  return {
    ...row,
    customer,
    internal_notes: internalNotes,
    owner: customerName(customer),
    phone: customer?.phone || '',
    email: customer?.email || '',
    photo: row.photo_url || null,
    notes: internalNotes || '',
    visits,
    last_visit_at: visits[0]?.date || null,
  };
};

const setStaffNote = async (table, idColumn, id, value) => {
  const notes = String(value || '').trim();
  if (!notes) {
    const { error } = await supabase.from(table).delete().eq(idColumn, id);
    if (error) throw error;
    return;
  }
  const { error } = await supabase
    .from(table)
    .upsert({ [idColumn]: id, notes }, { onConflict: idColumn });
  if (error) throw error;
};

const setCustomerStaffNote = (customerId, value) =>
  setStaffNote('customer_staff_notes', 'customer_id', customerId, value);

const setPetStaffNote = (petId, value) =>
  setStaffNote('pet_staff_notes', 'pet_id', petId, value);

const mapAppointment = (row) => {
  const pet = mapPet(relation(row?.pet));
  return row ? { ...row, pet, client: pet } : null;
};

const mapAppointmentRequest = (row) => {
  if (!row) return null;
  const pet = mapPet(relation(row.pet));
  const service = relation(row.service);
  const appointment = relation(row.appointment);
  return withAppointmentRequestStaffAction({
    ...row,
    request_kind: 'structured',
    approval_status: row.status,
    appointment_source: 'customer',
    scheduled_at: appointment?.scheduled_at || null,
    duration_minutes: appointment?.duration_minutes || service?.duration_minutes || 60,
    service,
    appointment,
    pet,
    client: pet,
    notes: row.coat_condition_notes || null,
  });
};

const mapLegacyAppointmentRequest = (row) => withAppointmentRequestStaffAction({
  ...mapAppointment(row),
  request_kind: 'legacy',
});

const mapCalendarVisit = (row) => {
  if (!row) return null;
  const pet = mapPet(relation(row.pet));
  return { ...mapVisit(row), pet, client: pet };
};

const getMemberships = async (userId) => {
  const { data, error } = await supabase
    .from('tenant_memberships')
    .select('tenant_id, role, created_at')
    .eq('user_id', userId)
    .order('created_at');
  if (error) throw error;
  return data || [];
};

const pickMembership = (memberships, roles = null, tenantId = null) => {
  const matches = memberships.filter(
    (item) => (!tenantId || item.tenant_id === tenantId) && (!roles || roles.includes(item.role))
  );
  return (
    matches.find(({ role }) => role === 'owner') ||
    matches.find(({ role }) => role === 'staff') ||
    matches.find(({ role }) => role === 'customer') ||
    null
  );
};

const adaptedRole = (role) => (STAFF_ROLES.includes(role) ? 'operator' : role === 'customer' ? 'customer' : null);

const requireContext = async (roles, tenantId = null) => {
  const user = await getCurrentUser();
  if (!user) throw new Error('Utente non autenticato');
  const memberships = await getMemberships(user.id);
  const membership = pickMembership(memberships, roles, tenantId);
  if (!membership) throw new Error('Accesso negato: membership non disponibile');
  return { user, memberships, membership, tenantId: membership.tenant_id };
};

const requireStaff = (tenantId = null) => requireContext(STAFF_ROLES, tenantId);

const getPetById = async (petId, tenantId = null) => {
  let query = supabase.from('pets').select(PET_SELECT).eq('id', petId);
  if (tenantId) query = query.eq('tenant_id', tenantId);
  const { data, error } = await query.single();
  if (error) throw error;
  return mapPet(data);
};

const fileExtension = (file) => {
  const fromName = getFileExtensionFromName(file?.name || '');
  if (fromName) return fromName;
  return { 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic', 'image/heif': 'heif' }[file?.type] || 'jpg';
};

const uploadPhoto = async ({ bucket, path, file, replace = false, contentType = null }) => {
  const storage = supabase.storage.from(bucket);
  const options = {
    upsert: false,
    contentType: contentType || getSafeImageMimeType(file),
  };
  const { error } = replace
    ? await storage.update(path, file, options)
    : await storage.upload(path, file, options);
  if (error) throw error;
  return storage.getPublicUrl(path).data.publicUrl;
};

const uploadClientPhoto = (userId, petId, file) => uploadPhoto({
  bucket: CLIENT_PHOTOS_BUCKET,
  path: `${userId}/${petId}-${Date.now()}.${fileExtension(file)}`,
  file,
});

const deletePhoto = async (url) => {
  const marker = `/storage/v1/object/public/${CLIENT_PHOTOS_BUCKET}/`;
  const index = typeof url === 'string' ? url.indexOf(marker) : -1;
  if (index === -1) return;
  const { error } = await supabase.storage
    .from(CLIENT_PHOTOS_BUCKET)
    .remove([decodeURIComponent(url.slice(index + marker.length))]);
  if (error) throw error;
};

const publicStoragePath = (url, bucket) => {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = typeof url === 'string' ? url.indexOf(marker) : -1;
  return index === -1
    ? null
    : decodeURIComponent(url.slice(index + marker.length).split(/[?#]/)[0]);
};

const promotionImageDetails = (file) => {
  const defaultExtension = PROMOTION_IMAGE_TYPES.get(file?.type);
  if (!defaultExtension) {
    throw new Error("Seleziona un'immagine JPEG, PNG, WebP o GIF.");
  }
  if (file.size > PROMOTION_IMAGE_MAX_BYTES) {
    throw new Error("L'immagine supera il limite di 5 MB.");
  }
  const namedExtension = getFileExtensionFromName(file.name || '');
  const extension = file.type === 'image/jpeg' && namedExtension === 'jpeg'
    ? 'jpeg'
    : defaultExtension;
  return { extension, contentType: file.type };
};

export const validatePromotionImageFile = (file) => {
  promotionImageDetails(file);
  return true;
};

const promotionImagePathFromUrl = (url, tenantId, promotionId) => {
  const path = publicStoragePath(url, PET_AVATARS_BUCKET);
  return path?.startsWith(`${tenantId}/promotions/${promotionId}.`) ? path : null;
};

const setPromotionImageUrl = async ({ promotionId, tenantId, imageUrl }) => {
  const { data, error } = await supabase
    .from('promotions')
    .update({ image_url: imageUrl })
    .eq('id', promotionId)
    .eq('tenant_id', tenantId)
    .select(PROMOTION_SELECT)
    .maybeSingle();
  if (error || !data) throw error || new Error('Promozione non trovata o accesso negato.');
  return data;
};

const uploadPromotionImage = async ({ promotion, tenantId, file, previousImageUrl = null }) => {
  const { extension, contentType } = promotionImageDetails(file);
  const path = `${tenantId}/promotions/${promotion.id}.${extension}`;
  const previousPath = promotionImagePathFromUrl(previousImageUrl, tenantId, promotion.id);
  const bucket = supabase.storage.from(PET_AVATARS_BUCKET);
  const publicUrl = bucket.getPublicUrl(path).data.publicUrl;
  const imageUrl = `${publicUrl}?v=${encodeURIComponent(generateId())}`;

  if (previousPath === path) {
    const linked = await setPromotionImageUrl({ promotionId: promotion.id, tenantId, imageUrl });
    try {
      await uploadPhoto({
        bucket: PET_AVATARS_BUCKET,
        path,
        file,
        replace: true,
        contentType,
      });
      return linked;
    } catch (error) {
      await setPromotionImageUrl({ promotionId: promotion.id, tenantId, imageUrl: previousImageUrl });
      throw error;
    }
  }

  await uploadPhoto({
    bucket: PET_AVATARS_BUCKET,
    path,
    file,
    contentType,
  });
  let linked;
  try {
    linked = await setPromotionImageUrl({ promotionId: promotion.id, tenantId, imageUrl });
  } catch (error) {
    if (previousPath !== path) await bucket.remove([path]).catch(() => {});
    throw error;
  }

  if (previousPath && previousPath !== path) {
    const { error: removeError } = await bucket.remove([previousPath]);
    if (removeError) {
      await setPromotionImageUrl({ promotionId: promotion.id, tenantId, imageUrl: previousImageUrl });
      await bucket.remove([path]).catch(() => {});
      throw removeError;
    }
  }
  return linked;
};

const removePromotionImage = async ({ promotion, tenantId, previousImageUrl }) => {
  const previousPath = promotionImagePathFromUrl(previousImageUrl, tenantId, promotion.id);
  if (!previousPath) return promotion;
  const { error } = await supabase.storage.from(PET_AVATARS_BUCKET).remove([previousPath]);
  if (!error) return promotion;
  return setPromotionImageUrl({
    promotionId: promotion.id,
    tenantId,
    imageUrl: previousImageUrl,
  }).then((restored) => {
    const failure = new Error('Rimozione immagine non riuscita.');
    failure.restoredPromotion = restored;
    throw failure;
  });
};

const uploadVisitPhoto = async ({ tenantId, petId, visitId, file }) => {
  const path = `${tenantId}/${petId}/visits/${visitId}/${Date.now()}-${generateId()}.${fileExtension(file)}`;
  const { error: uploadError } = await supabase.storage.from(PET_AVATARS_BUCKET).upload(path, file, {
    upsert: false,
    contentType: getSafeImageMimeType(file),
  });
  if (uploadError) throw uploadError;

  const photoUrl = supabase.storage.from(PET_AVATARS_BUCKET).getPublicUrl(path).data.publicUrl;
  const { error: updateError } = await supabase
    .from('visits')
    .update({ photo_url: photoUrl })
    .eq('id', visitId)
    .eq('pet_id', petId)
    .eq('tenant_id', tenantId);
  if (updateError) {
    await supabase.storage.from(PET_AVATARS_BUCKET).remove([path]);
    throw updateError;
  }
  return photoUrl;
};

const attachOptionalVisitPhoto = async (context) => {
  if (!context.file) return null;
  try {
    await uploadVisitPhoto(context);
    return null;
  } catch (error) {
    return error.message || 'caricamento non riuscito';
  }
};

const applyPhoto = async (userId, petId, file) => {
  if (!file) return { photoUrl: null, photoUploadError: null };
  try {
    const photoUrl = await uploadClientPhoto(userId, petId, file);
    const { error } = await supabase.from('pets').update({ photo_url: photoUrl }).eq('id', petId);
    if (error) throw error;
    return { photoUrl, photoUploadError: null };
  } catch (error) {
    return { photoUrl: null, photoUploadError: error.message };
  }
};

export const VALID_APPOINTMENT_STATUSES = [...APPOINTMENT_STATUSES];
export const VALID_ACQUISITION_SOURCES = [...ACQUISITION_SOURCES];
export const VALID_CUSTOMER_RELATIONSHIP_STATUSES = [...CUSTOMER_RELATIONSHIP_STATUSES];
export const VALID_REWARD_POINT_REASONS = [...REWARD_POINT_REASONS];
export const VALID_PROFILE_ROLES = [...PROFILE_ROLES];
export const VALID_APPOINTMENT_APPROVAL_STATUSES = [...APPROVAL_STATUSES];
export const VALID_APPOINTMENT_SOURCES = [...APPOINTMENT_SOURCES];

export const getUserProfile = async (userId) => {
  try {
    if (!userId) return null;
    const [{ data: profile, error }, memberships] = await Promise.all([
      supabase.from('profiles').select('id, business_name, role, created_at').eq('id', userId).maybeSingle(),
      getMemberships(userId),
    ]);
    if (error) throw error;
    const membership = pickMembership(memberships);
    return {
      ...(profile || { id: userId, business_name: null, created_at: null }),
      legacy_role: profile?.role || null,
      role: adaptedRole(membership?.role),
      membership_role: membership?.role || null,
      tenant_id: membership?.tenant_id || null,
      memberships,
    };
  } catch (error) {
    console.error('Errore caricamento profilo:', error.message);
    return null;
  }
};

export const ensureCustomerProfile = async (user) => {
  const profile = await getUserProfile(user?.id);
  if (!profile) throw new Error('Utente non autenticato');
  if (profile.role === 'operator') throw new Error('Questo account e un account operatore');
  if (profile.role !== 'customer') throw new Error('Account cliente non associato a un tenant');
  return profile;
};

export const ensureOperatorProfile = async (user) => {
  const profile = await getUserProfile(user?.id);
  if (!profile) throw new Error('Utente non autenticato');
  if (profile.role === 'customer') throw new Error('Questo account e un account cliente');
  if (profile.role !== 'operator') throw new Error('Account privo di membership staff');
  return profile;
};

export const createCustomerPortalInvite = async (petId) => {
  try {
    assertDemoWriteAllowed();
    const { user, tenantId } = await requireStaff();
    const pet = await getPetById(petId, tenantId);
    if (!pet.customer?.phone) throw new Error('Customer associato senza telefono');
    const token = generateInviteToken();
    const { data, error } = await supabase.from('customer_invitations').insert({
      id: `inv_${generateId().replace(/-/g, '')}`,
      token,
      operator_user_id: user.id,
      pet_id: petId,
      tenant_id: tenantId,
      phone: pet.customer.phone,
      first_name: pet.customer.first_name,
      last_name: pet.customer.last_name,
    }).select('id, token, pet_id, expires_at, created_at').single();
    if (error) throw error;
    return {
      ...data,
      inviteUrl: `${getPublicAppOrigin()}/u/redeem/${token}`,
      recipient: pet.owner,
      phone: pet.phone,
      petName: pet.name,
      petBreed: pet.breed,
    };
  } catch (error) {
    throw new Error(`Non riesco a creare l'invito cliente: ${error.message}`);
  }
};

export const unlinkCustomerAccount = async (customerId) => {
  assertDemoWriteAllowed();
  if (!customerId) throw new Error('Customer non disponibile');
  await requireStaff();
  const { data, error } = await supabase.rpc('unlink_customer_account', {
    p_customer_id: customerId,
  });
  if (error) throw new Error(`Non riesco a scollegare l'account: ${error.message}`);
  return data;
};



export const getAllPets = async (tenantId = null, filters = {}) => {
  try {
    const context = await requireStaff(tenantId);
    const { data, error } = await supabase.from('pets').select(PET_SELECT).eq('tenant_id', context.tenantId);
    if (error) throw error;
    const search = String(filters.search || '').trim().toLowerCase();
    const pets = (data || []).map(mapPet).filter((pet) =>
      (!search || [pet.name, pet.breed, pet.owner, pet.phone].some((value) => String(value || '').toLowerCase().includes(search))) &&
      (typeof filters.isBlacklisted !== 'boolean' || pet.is_blacklisted === filters.isBlacklisted)
    );
    const sortBy = filters.sortBy || 'last_visit_at';
    const direction = filters.ascending === true ? 1 : -1;
    return pets.sort((a, b) => {
      const compared = String(a[sortBy] || '').localeCompare(String(b[sortBy] || ''), 'it');
      return compared ? compared * direction : String(a.name).localeCompare(String(b.name), 'it');
    });
  } catch (error) {
    throw new Error(`Non riesco a caricare i pet: ${error.message}`);
  }
};

export const getAllClients = (filters = {}) => getAllPets(null, filters);

export const getCalendarPetOptions = async () => {
  try {
    const { tenantId } = await requireStaff();
    const { data, error } = await supabase
      .from('pets')
      .select(CALENDAR_PET_SELECT)
      .eq('tenant_id', tenantId)
      .order('name');
    if (error) throw error;
    return (data || []).map(mapPet);
  } catch (error) {
    throw new Error(`Non riesco a caricare i pet del calendario: ${error.message}`);
  }
};

export const createCalendarCustomerPet = async (input) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  const owner = splitCustomerName(input?.ownerName || '');
  const petName = String(input?.petName || '').trim();
  const phone = String(input?.phone || '').trim();
  const phoneNotProvided = input?.phoneNotProvided === true;

  if (!owner.firstName) throw new Error('Il nome del proprietario e obbligatorio');
  if (!petName) throw new Error('Il nome del pet e obbligatorio');
  if (!phoneNotProvided && !phone) {
    throw new Error('Inserisci il telefono oppure dichiara che non e stato fornito');
  }

  const { data, error } = await supabase.rpc('create_calendar_customer_pet', {
    p_tenant_id: tenantId,
    p_customer_first_name: owner.firstName,
    p_customer_last_name: owner.lastName,
    p_customer_phone: phoneNotProvided ? null : phone,
    p_phone_not_provided: phoneNotProvided,
    p_pet_name: petName,
    p_pet_species: String(input?.species || '').trim() || null,
    p_pet_breed: String(input?.breed || '').trim() || null,
    p_pet_sex: input?.sex || null,
  });
  if (error) throw new Error(`Non riesco a creare il nuovo pet: ${error.message}`);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result?.outcome) throw new Error('Esito della creazione non disponibile');
  if (result.outcome === 'phone_conflict') {
    return {
      outcome: result.outcome,
      existingCustomerId: result.customer_id,
      existingCustomerName: customerName({
        first_name: result.existing_first_name,
        last_name: result.existing_last_name,
      }),
      existingPhone: result.existing_phone,
    };
  }
  if (result.outcome !== 'created' || !result.customer_id || !result.pet_id) {
    throw new Error('Customer e pet non risultano creati');
  }
  return {
    outcome: result.outcome,
    customerId: result.customer_id,
    petId: result.pet_id,
  };
};

export const getCustomerDirectory = async () => {
  const { tenantId } = await requireStaff();
  const { data, error } = await supabase
    .from('customers')
    .select(`
      id,
      tenant_id,
      user_id,
      first_name,
      last_name,
      email,
      phone,
      acquisition_source,
      relationship_status,
      created_at,
      updated_at,
      staff_notes:customer_staff_notes(notes),
      pets(id, name, breed, photo_url, created_at)
    `)
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Non riesco a caricare la rubrica contatti: ${error.message}`);

  const { data: invitations, error: invitationError } = await supabase
    .from('customer_invitations').select('pet_id, accepted_by, accepted_at')
    .eq('tenant_id', tenantId).not('accepted_at', 'is', null)
    .order('accepted_at', { ascending: false });
  if (invitationError) throw new Error('Non riesco a caricare gli account collegati.');

  return (data || []).map((customer) => {
    const operatorNotes = relation(customer.staff_notes)?.notes || null;
    const pets = [...(customer.pets || [])].sort((a, b) =>
      String(a.name || '').localeCompare(String(b.name || ''), 'it')
    );
    const pendingPetPattern = /(?:^|\n)\[Lead\] Pet dichiarato: ([^\n]+)/;
    const pendingPetName = operatorNotes?.match(pendingPetPattern)?.[1]?.trim() || '';
    const visibleNotes = String(operatorNotes || '')
      .replace(pendingPetPattern, '')
      .trim();
    return {
      ...customer,
      operator_notes: operatorNotes,
      linked_at: customer.user_id ? invitations?.find((invite) =>
        invite.accepted_by === customer.user_id && pets.some((pet) => pet.id === invite.pet_id)
      )?.accepted_at || null : null,
      owner_name: customerName(customer),
      notes: visibleNotes,
      source: customer.acquisition_source || 'manual',
      status: customer.relationship_status || (pets.length ? 'active' : 'lead'),
      pets,
      pending_pet_name: pendingPetName,
      pet_name: pets.map((pet) => pet.name).join(', ') || pendingPetName,
    };
  });
};

export const findCustomerByPhone = async (phone) => {
  const { tenantId } = await requireStaff();
  const normalizedPhone = normalizePhoneIt(phone);
  if (!normalizedPhone) return null;
  const { data, error } = await supabase
    .from('customers')
    .select('id, first_name, last_name, phone, pets(id, name)')
    .eq('tenant_id', tenantId)
    .eq('phone', normalizedPhone)
    .limit(1);
  if (error) throw new Error(`Non riesco a verificare il telefono: ${error.message}`);
  return data?.[0] || null;
};

export const upsertCustomerLead = async (leadData) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (!leadData.owner_name?.trim()) throw new Error('Il nome del proprietario e obbligatorio');
  if (!leadData.phone?.trim()) throw new Error('Il telefono e obbligatorio');
  const { firstName, lastName } = splitCustomerName(leadData.owner_name);
  const source = ACQUISITION_SOURCES.includes(leadData.source) ? leadData.source : 'manual';
  const noteParts = [
    leadData.pet_name?.trim() ? `[Lead] Pet dichiarato: ${leadData.pet_name.trim()}` : null,
    leadData.notes?.trim() || null,
  ].filter(Boolean);
  const { data, error } = await supabase.rpc('upsert_customer_lead', {
    p_tenant_id: tenantId,
    p_first_name: firstName,
    p_phone: leadData.phone.trim(),
    p_last_name: lastName,
    p_operator_notes: noteParts.join('\n') || null,
    p_acquisition_source: source,
    p_relationship_status: 'lead',
  });
  if (error) throw new Error(`Non riesco ad aggiungere il lead: ${error.message}`);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result?.customer_id) throw new Error('Identificativo customer non disponibile');
  return result;
};

export const updateCustomerRelationshipStatus = async (customerId, status) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (!CUSTOMER_RELATIONSHIP_STATUSES.includes(status)) {
    throw new Error('Stato relazione non valido');
  }
  const { error } = await supabase
    .from('customers')
    .update({ relationship_status: status })
    .eq('id', customerId)
    .eq('tenant_id', tenantId);
  if (error) throw new Error(`Non riesco ad aggiornare lo stato del customer: ${error.message}`);
};

export const addRewardPointMovement = async (petId, pointData) => {
  assertDemoWriteAllowed();
  const { user, tenantId } = await requireStaff();
  await getPetById(petId, tenantId);
  const points = Number.parseInt(pointData.points, 10);
  if (!Number.isFinite(points) || points === 0) throw new Error('Inserisci un numero di punti diverso da zero');
  const { data, error } = await supabase.from('reward_points').insert({
    id: generateId(), user_id: user.id, pet_id: petId, tenant_id: tenantId, points,
    reason: REWARD_POINT_REASONS.includes(pointData.reason) ? pointData.reason : 'manual',
    note: pointData.note?.trim() || null,
  }).select('id').single();
  if (error) throw new Error(`Non riesco ad aggiungere i punti premio: ${error.message}`);
  return data.id;
};

export const addCustomerWithPet = async (tenantId, customerData, petData) => {
  try {
    assertDemoWriteAllowed();
    const { user, tenantId: activeTenant } = await requireStaff(tenantId);
    if (!customerData?.first_name?.trim()) throw new Error('Il nome del proprietario e obbligatorio');
    if (!customerData?.phone?.trim()) throw new Error('Il telefono del proprietario e obbligatorio');
    if (!petData?.name?.trim()) throw new Error('Il nome del pet e obbligatorio');
    const { data, error } = await supabase.rpc('add_customer_with_pet', {
      p_tenant_id: activeTenant,
      p_customer_first_name: customerData.first_name.trim(),
      p_customer_phone: customerData.phone.trim(),
      p_pet_name: petData.name.trim(),
      p_customer_last_name: customerData.last_name?.trim() || null,
      p_customer_email: customerData.email?.trim() || null,
      p_customer_marketing_opt_in: customerData.marketing_opt_in === true,
      p_customer_operator_notes: customerData.operator_notes?.trim() || null,
      p_pet_species: petData.species?.trim() || null,
      p_pet_breed: petData.breed?.trim() || null,
      p_pet_birth_date: petData.birth_date || null,
      p_pet_sex: petData.sex || null,
      p_pet_microchip: petData.microchip?.trim() || null,
      p_pet_weight_kg: petData.weight_kg || null,
      p_pet_neutered: typeof petData.neutered === 'boolean' ? petData.neutered : null,
      p_pet_color: petData.color?.trim() || null,
      p_pet_coat_preferences: petData.coat_preferences || null,
      p_pet_owner_notes: petData.owner_notes?.trim() || null,
      p_pet_internal_notes: petData.internal_notes?.trim() || null,
      p_pet_photo_url: petData.photo_url || null,
    });
    if (error) throw error;
    const created = Array.isArray(data) ? data[0] : data;
    if (!created?.customer_id || !created?.pet_id) throw new Error('Identificativi creati non disponibili');
    return { ...created, ...(await applyPhoto(user.id, created.pet_id, petData.photoFile)) };
  } catch (error) {
    if (error?.code === '23505' && /customers_tenant_phone_unique/.test(error.message || '')) {
      const conflict = new Error('Questo telefono è già associato a un proprietario. Controlla la sua scheda e aggiungi lì il pet.');
      conflict.code = 'CUSTOMER_PHONE_CONFLICT';
      throw conflict;
    }
    throw new Error(`Non riesco ad aggiungere customer e pet: ${error.message}`);
  }
};

export const addPetToCustomer = async (customerId, petData) => {
  assertDemoWriteAllowed();
  const { user, tenantId } = await requireStaff();
  if (!petData?.name?.trim()) throw new Error('Il nome del pet e obbligatorio');
  const { data: customer, error: customerError } = await supabase
    .from('customers')
    .select('id, tenant_id, relationship_status, staff_notes:customer_staff_notes(notes)')
    .eq('id', customerId)
    .eq('tenant_id', tenantId)
    .single();
  if (customerError) throw customerError;
  const { data, error } = await supabase.from('pets').insert({
    tenant_id: customer.tenant_id, customer_id: customer.id, owner_user_id: user.id,
    name: petData.name.trim(), species: petData.species?.trim() || null,
    breed: petData.breed?.trim() || null, birth_date: petData.birth_date || null,
    sex: petData.sex || null, microchip: petData.microchip?.trim() || null,
    weight_kg: petData.weight_kg || null,
    neutered: typeof petData.neutered === 'boolean' ? petData.neutered : null,
    color: petData.color?.trim() || null, coat_preferences: petData.coat_preferences || null,
    owner_notes: petData.owner_notes?.trim() || null,
    photo_url: petData.photo_url || null,
  }).select('id').single();
  if (error) throw new Error(`Non riesco ad aggiungere il pet: ${error.message}`);

  const originalOperatorNotes = relation(customer.staff_notes)?.notes || null;
  const notesWithoutPendingPet = String(originalOperatorNotes || '')
    .replace(/(?:^|\n)\[Lead\] Pet dichiarato: [^\n]+/, '')
    .trim();
  const transferredPetNotes = String(petData.internal_notes || '').trim();
  const operatorNotes = notesWithoutPendingPet === transferredPetNotes
    ? null
    : notesWithoutPendingPet || null;
  try {
    await setPetStaffNote(data.id, petData.internal_notes);
    const { error: statusError } = await supabase
      .from('customers')
      .update({ relationship_status: 'active' })
      .eq('id', customer.id)
      .eq('tenant_id', tenantId);
    if (statusError) throw statusError;
    await setCustomerStaffNote(customer.id, operatorNotes);
  } catch (writeError) {
    await supabase.from('pets').delete().eq('id', data.id).eq('tenant_id', tenantId);
    await supabase
      .from('customers')
      .update({ relationship_status: customer.relationship_status })
      .eq('id', customer.id)
      .eq('tenant_id', tenantId);
    await setCustomerStaffNote(customer.id, originalOperatorNotes).catch(() => {});
    throw new Error(`Pet non confermato: ${writeError.message}`);
  }

  return { pet_id: data.id, ...(await applyPhoto(user.id, data.id, petData.photoFile)) };
};

export const addClient = async (clientData) => {
  const { tenantId } = await requireStaff();
  const { firstName, lastName } = splitCustomerName(clientData.owner);
  const result = await addCustomerWithPet(
    tenantId,
    { first_name: firstName, last_name: lastName, phone: clientData.phone },
    { name: clientData.name, breed: clientData.breed, internal_notes: clientData.notes, photoFile: clientData.photoFile }
  );
  return result.pet_id;
};

export const updateClient = async (petId, input) => {
  assertDemoWriteAllowed();
  const { user, tenantId } = await requireStaff();
  if (!input.name?.trim() || !input.owner?.trim() || !input.phone?.trim()) throw new Error('Nome pet, proprietario e telefono sono obbligatori');
  const pet = await getPetById(petId, tenantId);
  if (!pet.customer_id) throw new Error('Customer associato non disponibile');
  const { firstName, lastName } = splitCustomerName(input.owner);
  const { error: customerError } = await supabase.from('customers').update({
    first_name: firstName, last_name: lastName, phone: normalizePhoneIt(input.phone),
  }).eq('id', pet.customer_id).eq('tenant_id', tenantId);
  if (customerError) throw customerError;
  let photoUrl = pet.photo_url;
  if (input.photoFile) {
    const uploaded = await uploadClientPhoto(user.id, petId, input.photoFile);
    if (photoUrl) await deletePhoto(photoUrl);
    photoUrl = uploaded;
  } else if (input.removePhoto || input.photo === '') {
    if (photoUrl) await deletePhoto(photoUrl);
    photoUrl = null;
  }
  try {
    await setPetStaffNote(petId, input.notes);
  } catch (noteError) {
    throw new Error(`Non riesco a salvare le note interne: ${noteError.message}`);
  }
  const { error } = await supabase.from('pets').update({
    name: input.name.trim(),
    species: input.species?.trim() || null,
    breed: input.breed?.trim() || null,
    birth_date: input.birth_date || null,
    sex: input.sex || null,
    microchip: input.microchip?.trim() || null,
    weight_kg: input.weight_kg ? Number(input.weight_kg) : null,
    color: input.color?.trim() || null,
    neutered: input.neutered === '' || input.neutered == null
      ? null
      : input.neutered === true || input.neutered === 'true',
    photo_url: photoUrl,
  }).eq('id', petId).eq('tenant_id', tenantId);
  if (error) {
    await setPetStaffNote(petId, pet.notes).catch(() => {});
    throw new Error(`Non riesco a modificare il pet: ${error.message}`);
  }
};

export const deleteClient = async (petId) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  const pet = await getPetById(petId, tenantId);
  const { error } = await supabase.from('pets').delete().eq('id', petId).eq('tenant_id', tenantId);
  if (error?.details === 'GH113_FUTURE_APPOINTMENTS') {
    throw new Error('Il pet ha appuntamenti futuri attivi. Annullali o spostali prima di eliminare la scheda.');
  }
  if (error) throw new Error(`Non riesco a eliminare il pet: ${error.message}`);
  if (!pet.photo_url) return { photoCleanupError: null };
  try {
    await deletePhoto(pet.photo_url);
    return { photoCleanupError: null };
  } catch (photoError) {
    return { photoCleanupError: photoError.message || 'errore sconosciuto' };
  }
};

export const getPetDeletionImpact = async (petId) => {
  const { tenantId } = await requireStaff();
  const { data, error } = await supabase.from('appointments')
    .select('id, scheduled_at, status')
    .eq('tenant_id', tenantId)
    .eq('pet_id', petId)
    .order('scheduled_at');
  if (error) throw new Error(`Non riesco a verificare l'agenda del pet: ${error.message}`);
  return data || [];
};

export const addVisit = async (petId, input) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  await getPetById(petId, tenantId);
  if (!input.cost || input.cost <= 0) throw new Error('Il costo deve essere maggiore di zero');
  const serviceId = input.service_id || null;
  if (serviceId) {
    const { data: service, error: serviceError } = await supabase.from('services')
      .select('id')
      .eq('id', serviceId)
      .eq('tenant_id', tenantId)
      .maybeSingle();
    if (serviceError || !service) throw new Error('Il servizio scelto non è disponibile');
  }
  const { data, error } = await supabase.rpc('create_staff_visit', {
    p_pet_id: petId, p_date: input.date,
    p_treatments: input.treatments || null, p_issues: input.issues || null,
    p_cost: Number.parseFloat(input.cost), p_discount_percent: input.discount_percent || 0,
    p_service_id: serviceId,
  });
  if (error) throw new Error(`Non riesco ad aggiungere la visita: ${error.message}`);
  const photoUploadError = await attachOptionalVisitPhoto({
    tenantId,
    petId,
    visitId: data.id,
    file: input.photoFile,
  });
  return { id: data.id, photoUploadError };
};

export const completeAppointmentWithVisit = async (appointmentId, input) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (!appointmentId) throw new Error('Appuntamento non disponibile');
  if (!input.date || !input.cost || Number(input.cost) <= 0) {
    throw new Error('Data e costo positivo sono obbligatori');
  }
  const { data, error } = await supabase.rpc('complete_appointment_with_visit', {
    p_appointment_id: appointmentId,
    p_date: input.date,
    p_treatments: input.treatments || null,
    p_issues: input.issues || null,
    p_cost: Number(input.cost),
    p_service_id: input.service_id || null,
  });
  if (error) throwAppointmentWriteError(error, 'Non riesco a chiudere lavorazione e appuntamento');
  const visitId = data?.id || data;
  const petId = data?.pet_id;
  const photoUploadError = petId
    ? await attachOptionalVisitPhoto({ tenantId, petId, visitId, file: input.photoFile })
    : input.photoFile
      ? 'la visita è stata salvata, ma non è stato possibile associare la foto'
      : null;
  return { id: visitId, photoUploadError };
};

export const getVisitFormContext = async (appointmentId = null) => {
  const { tenantId } = await requireStaff();
  const appointmentPromise = appointmentId
    ? supabase.from('appointments')
      .select('id, service_id')
      .eq('id', appointmentId)
      .eq('tenant_id', tenantId)
      .single()
    : Promise.resolve({ data: null, error: null });

  const [servicesResult, appointmentResult] = await Promise.all([
    supabase.from('services')
      .select('id, name, duration_minutes, financials:service_financials(price_cents), is_active, display_order')
      .eq('tenant_id', tenantId)
      .order('display_order')
      .order('name'),
    appointmentPromise,
  ]);

  if (servicesResult.error) {
    throw new Error(`Non riesco a caricare i servizi: ${servicesResult.error.message}`);
  }
  if (appointmentResult.error) {
    throw new Error(`Non riesco a leggere il servizio dell'appuntamento: ${appointmentResult.error.message}`);
  }

  const appointmentServiceId = appointmentResult.data?.service_id || null;
  return {
    appointment: appointmentResult.data,
    services: (servicesResult.data || []).map((service) => ({ ...service, ...relation(service.financials) })).filter(
      (service) => service.is_active || service.id === appointmentServiceId
    ),
  };
};

export const deleteVisit = async (visitId, petId) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  await getPetById(petId, tenantId);
  const { data: visit, error: visitError } = await supabase
    .from('visits')
    .select('photo_url')
    .eq('id', visitId)
    .eq('pet_id', petId)
    .eq('tenant_id', tenantId)
    .single();
  if (visitError) throw new Error(`Non riesco a leggere la visita: ${visitError.message}`);
  const { error } = await supabase.rpc('delete_staff_visit_reopen_appointment', {
    p_visit_id: visitId,
    p_pet_id: petId,
  });
  if (error) throw new Error(`Non riesco a eliminare la visita: ${error.message}`);
  const photoPath = publicStoragePath(visit.photo_url, PET_AVATARS_BUCKET);
  if (photoPath) await supabase.storage.from(PET_AVATARS_BUCKET).remove([photoPath]);
};

export const removeVisitPhoto = async (visitId, petId) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  await getPetById(petId, tenantId);
  const { data: visit, error: readError } = await supabase
    .from('visits')
    .select('photo_url')
    .eq('id', visitId)
    .eq('pet_id', petId)
    .eq('tenant_id', tenantId)
    .single();
  if (readError) throw new Error(`Non riesco a leggere la foto visita: ${readError.message}`);
  if (!visit.photo_url) return;

  const { error: updateError } = await supabase
    .from('visits')
    .update({ photo_url: null })
    .eq('id', visitId)
    .eq('pet_id', petId)
    .eq('tenant_id', tenantId);
  if (updateError) throw new Error(`Non riesco a rimuovere la foto visita: ${updateError.message}`);

  const photoPath = publicStoragePath(visit.photo_url, PET_AVATARS_BUCKET);
  if (!photoPath) return;
  const { error: removeError } = await supabase.storage.from(PET_AVATARS_BUCKET).remove([photoPath]);
  if (removeError) {
    await supabase.from('visits').update({ photo_url: visit.photo_url }).eq('id', visitId).eq('tenant_id', tenantId);
    throw new Error(`Non riesco a rimuovere il file della visita: ${removeError.message}`);
  }
};

export const setClientBlacklistStatus = async (petId, isBlacklisted) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  await getPetById(petId, tenantId);
  const { data, error } = await supabase.from('pets').update({ is_blacklisted: Boolean(isBlacklisted) }).eq('id', petId).eq('tenant_id', tenantId).select('id, no_show_score, is_blacklisted').single();
  if (error) throw new Error(`Non riesco ad aggiornare la blacklist: ${error.message}`);
  return data;
};

export const setPetAwardedFidelityTier = async (petId, tier) => {
  assertDemoWriteAllowed();
  const awardedTier = tier || null;
  if (awardedTier && !AWARDED_FIDELITY_TIERS.includes(awardedTier)) {
    throw new Error('Qualifica fidelity non valida');
  }
  const { tenantId } = await requireStaff();
  const { data, error } = await supabase
    .from('pets')
    .update({ awarded_fidelity_tier: awardedTier })
    .eq('id', petId)
    .eq('tenant_id', tenantId)
    .select('id, awarded_fidelity_tier')
    .maybeSingle();
  if (error) throw new Error(`Non riesco ad aggiornare la qualifica: ${error.message}`);
  if (!data) throw new Error('Pet non trovato o accesso negato');
  return data;
};

export const addAppointment = async (input) => {
  assertDemoWriteAllowed();
  const { user, tenantId } = await requireStaff();
  const petId = input.pet_id || input.clientId;
  const status = input.status || 'scheduled';
  if (!petId || !input.scheduled_at) throw new Error('Pet e data sono obbligatori');
  if (!APPOINTMENT_STATUSES.includes(status)) throw new Error('Stato appuntamento non valido');
  if (status === 'no_show') throw new Error("L'assenza si segna su un appuntamento programmato");
  await getPetById(petId, tenantId);
  const { data, error } = await supabase.from('appointments').insert({
    id: generateId(), user_id: user.id, pet_id: petId, tenant_id: tenantId,
    scheduled_at: input.scheduled_at, duration_minutes: Number(input.duration_minutes) || 60,
    status, approval_status: APPROVAL_STATUSES.includes(input.approval_status) ? input.approval_status : 'approved',
    appointment_source: APPOINTMENT_SOURCES.includes(input.appointment_source) ? input.appointment_source : 'operator',
    requested_by_customer_id: input.requested_by_customer_id || null,
    notes: input.notes || null, external_calendar: input.external_calendar || null,
    service_id: input.service_id || null,
  }).select('id').single();
  if (error) throwAppointmentWriteError(error, "Non riesco a creare l'appuntamento");
  return data.id;
};


export const getAppointments = async (filters = {}) => {
  const { tenantId } = await requireStaff();
  let query = supabase.from('appointments').select(APPOINTMENT_SELECT).eq('tenant_id', tenantId).order('scheduled_at');
  if (filters.from) query = query.gte('scheduled_at', filters.from);
  if (filters.to) query = query.lte('scheduled_at', filters.to);
  if (filters.includePending !== true) query = query.neq('approval_status', 'pending');
  if (filters.includeRejected !== true) query = query.neq('approval_status', 'rejected');
  const { data, error } = await query;
  if (error) throw new Error(`Non riesco a caricare il calendario: ${error.message}`);
  return (data || []).map(mapAppointment);
};

export const getCalendarWeekData = async ({ from, to, includeSearchIndex = false } = {}) => {
  if (!from || !to) throw new Error('La settimana del calendario e obbligatoria');

  const { tenantId } = await requireStaff();
  const fromIso = new Date(`${from}T00:00:00`).toISOString();
  const toIso = new Date(`${to}T23:59:59.999`).toISOString();
  const nowIso = new Date().toISOString();

  const [
    appointmentsResult,
    structuredResult,
    legacyResult,
    visitsResult,
    openAppointmentsResult,
    openStructuredResult,
    openLegacyResult,
    searchResult,
  ] = await Promise.all([
    supabase
      .from('appointments')
      .select(APPOINTMENT_SELECT)
      .eq('tenant_id', tenantId)
      .gte('scheduled_at', fromIso)
      .lte('scheduled_at', toIso)
      .or('status.eq.scheduled,and(approval_status.neq.pending,approval_status.neq.rejected)')
      .order('scheduled_at'),
    supabase
      .from('appointment_requests')
      .select(APPOINTMENT_REQUEST_SELECT)
      .eq('tenant_id', tenantId)
      .eq('status', 'pending')
      .gte('desired_date', from)
      .lte('desired_date', to)
      .order('created_at', { ascending: false }),
    supabase
      .from('appointments')
      .select(APPOINTMENT_SELECT)
      .eq('tenant_id', tenantId)
      .eq('approval_status', 'pending')
      .eq('appointment_source', 'customer')
      .gte('scheduled_at', fromIso)
      .lte('scheduled_at', toIso)
      .order('created_at', { ascending: false }),
    supabase
      .from('visits')
      .select(CALENDAR_VISIT_SELECT)
      .eq('tenant_id', tenantId)
      .is('appointment_id', null)
      .gte('date', from)
      .lte('date', to)
      .order('date'),
    supabase
      .from('appointments')
      .select(APPOINTMENT_SELECT)
      .eq('tenant_id', tenantId)
      .gt('scheduled_at', nowIso)
      .neq('status', 'cancelled')
      .or('approval_status.is.null,approval_status.eq.approved')
      .order('scheduled_at'),
    supabase
      .from('appointment_requests')
      .select(APPOINTMENT_REQUEST_SELECT)
      .eq('tenant_id', tenantId)
      .eq('status', 'pending')
      .order('desired_date'),
    supabase
      .from('appointments')
      .select(APPOINTMENT_SELECT)
      .eq('tenant_id', tenantId)
      .eq('approval_status', 'pending')
      .eq('appointment_source', 'customer')
      .order('scheduled_at'),
    includeSearchIndex
      ? supabase.from('appointments').select(APPOINTMENT_SELECT, { count: 'exact' })
        .eq('tenant_id', tenantId).eq('status', 'scheduled').order('scheduled_at')
      : Promise.resolve(null),
  ]);

  if (appointmentsResult.error) {
    throw new Error(`Non riesco a caricare gli appuntamenti: ${appointmentsResult.error.message}`);
  }
  if (structuredResult.error) {
    throw new Error(`Non riesco a caricare le richieste: ${structuredResult.error.message}`);
  }
  if (legacyResult.error) {
    throw new Error(`Non riesco a caricare le richieste precedenti: ${legacyResult.error.message}`);
  }
  if (visitsResult.error) {
    throw new Error(`Non riesco a caricare le lavorazioni: ${visitsResult.error.message}`);
  }
  if (openAppointmentsResult.error || openStructuredResult.error || openLegacyResult.error) {
    throw new Error('Non riesco a verificare gli appuntamenti già aperti per i pet');
  }

  return {
    appointments: (appointmentsResult.data || [])
      .filter((row) => !(row.approval_status === 'pending' && row.appointment_source === 'customer'))
      .map(mapAppointment),
    requests: [
      ...(structuredResult.data || []).map(mapAppointmentRequest),
      ...(legacyResult.data || []).map(mapLegacyAppointmentRequest),
    ].sort((left, right) => String(right.created_at || '').localeCompare(String(left.created_at || ''))),
    visits: (visitsResult.data || []).map(mapCalendarVisit),
    openBookings: [
      ...(openAppointmentsResult.data || []).map(mapAppointment),
      ...(openStructuredResult.data || []).map(mapAppointmentRequest),
      ...(openLegacyResult.data || []).map(mapLegacyAppointmentRequest),
    ],
    searchAppointments: searchResult ? (searchResult.data || []).map(mapAppointment) : undefined,
    searchError: searchResult?.error
      ? 'Non riesco a cercare fuori settimana. Ricarica la pagina per riprovare.'
      : searchResult && searchResult.count > (searchResult.data || []).length
        ? 'Ricerca fuori settimana incompleta: non posso escludere altre corrispondenze.'
        : '',
  };
};

const readPendingAppointmentRequests = async (tenantId, petId = null) => {
  const forPet = (query) => petId ? query.eq('pet_id', petId) : query;
  const [structuredResult, legacyResult] = await Promise.all([
    forPet(supabase.from('appointment_requests').select(APPOINTMENT_REQUEST_SELECT)
      .eq('tenant_id', tenantId).eq('status', 'pending')
      .order('created_at', { ascending: false })),
    forPet(supabase.from('appointments').select(APPOINTMENT_SELECT)
      .eq('tenant_id', tenantId).eq('approval_status', 'pending')
      .eq('appointment_source', 'customer').order('created_at', { ascending: false })),
  ]);
  if (structuredResult.error) {
    throw new Error(`Non riesco a caricare le nuove richieste: ${structuredResult.error.message}`);
  }
  if (legacyResult.error) {
    throw new Error(`Non riesco a caricare le richieste precedenti: ${legacyResult.error.message}`);
  }
  return [
    ...(structuredResult.data || []).map(mapAppointmentRequest),
    ...(legacyResult.data || []).map(mapLegacyAppointmentRequest),
  ].sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
};

export const getPendingAppointmentRequests = async () => {
  const { tenantId } = await requireStaff();
  return readPendingAppointmentRequests(tenantId);
};

export const getRequestArchive = async ({ petId, outcome, search, period, offset = 0, limit = 6 } = {}) => {
  const { tenantId } = await requireStaff();
  let query = supabase.from('staff_request_archive')
    .select('request_id,pet_id,pet_available,pet_name,owner_name,owner_phone,service_name,outcome,desired_date,time_preference,closed_at,arrived_at,scheduled_at,snapshot_at', { count: 'exact' })
    .eq('tenant_id', tenantId)
    .order('closed_at', { ascending: false, nullsFirst: false })
    .order('request_id');
  if (petId) query = query.eq('pet_id', petId);
  if (outcome) query = query.eq('outcome', outcome);
  if (search) query = query.ilike('search_text', `%${search.replace(/[\\%_]/g, '\\$&')}%`);
  if (period) query = query.gte('arrived_at', period.from).lt('arrived_at', period.until);
  const { data, count, error } = await query.range(offset, offset + limit - 1);
  if (error) throw new Error('Non riesco a caricare l’archivio delle richieste.');
  return { rows: data, count };
};

export const getArchivePetLabel = async (petId) => {
  const { tenantId } = await requireStaff();
  const { data, error } = await supabase.from('pets')
    .select('name,customer:customers(first_name,last_name)')
    .eq('tenant_id', tenantId).eq('id', petId).maybeSingle();
  if (error) throw new Error('Non riesco a leggere il nome della scheda.');
  return data && { pet_name: data.name, owner_name: customerName(relation(data.customer)) };
};

export const getRequestHistory = async (requestId) => {
  const { tenantId } = await requireStaff();
  const { data, error } = await supabase.from('appointment_request_events')
    .select('id,action,occurred_at,actor_kind,before_state,after_state')
    .eq('tenant_id', tenantId).eq('request_id', requestId).order('id');
  if (error || !data.length) throw new Error('Non riesco a leggere la storia di questa richiesta.');
  return data;
};

export const getAppointmentRequestsForStaff = async () => {
  const { tenantId } = await requireStaff();
  const withdrawnSince = new Date(
    Date.now() - RECENT_WITHDRAWN_REQUEST_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();
  const [structuredResult, legacyResult, withdrawnResult] = await Promise.all([
    supabase.from('appointment_requests').select(APPOINTMENT_REQUEST_SELECT)
      .eq('tenant_id', tenantId).eq('status', 'pending')
      .order('created_at', { ascending: false }),
    supabase.from('appointments').select(APPOINTMENT_SELECT)
      .eq('tenant_id', tenantId).eq('approval_status', 'pending')
      .eq('appointment_source', 'customer').order('created_at', { ascending: false }),
    supabase.from('appointment_requests').select(APPOINTMENT_REQUEST_SELECT)
      .eq('tenant_id', tenantId).eq('status', 'withdrawn')
      .gte('withdrawn_at', withdrawnSince)
      .order('withdrawn_at', { ascending: false }),
  ]);
  if (structuredResult.error || legacyResult.error || withdrawnResult.error) {
    throw new Error('Non riesco a caricare le richieste del salone');
  }
  return [
    ...(structuredResult.data || []).map(mapAppointmentRequest),
    ...(legacyResult.data || []).map(mapLegacyAppointmentRequest),
    ...(withdrawnResult.data || []).map(mapAppointmentRequest),
  ].sort((a, b) => String(b.withdrawn_at || b.created_at || '').localeCompare(String(a.withdrawn_at || a.created_at || ''), 'it'));
};

export const resolveAppointmentRequest = async (
  requestId,
  decision,
  scheduledDate = null,
  scheduledTime = null,
  durationMinutes = null
) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (!['approved', 'rejected'].includes(decision)) throw new Error('Decisione richiesta non valida');
  if (decision === 'approved' && (!scheduledDate || !scheduledTime)) throw new Error('Data e ora sono obbligatorie');
  const duration = Number(durationMinutes);
  if (decision === 'approved' && (!Number.isInteger(duration) || duration < 15)) {
    throw new Error('La durata effettiva deve essere di almeno 15 minuti');
  }

  const { error: rpcError } = await supabase.rpc('resolve_appointment_request_local', {
    p_request_id: requestId,
    p_decision: decision,
    p_scheduled_date: decision === 'approved' ? scheduledDate : null,
    p_scheduled_time: decision === 'approved' ? scheduledTime : null,
    p_duration_minutes: decision === 'approved' ? duration : null,
  });
  if (rpcError) throwAppointmentWriteError(rpcError, 'Non riesco ad aggiornare la richiesta');

  const { data, error } = await supabase.from('appointment_requests')
    .select(APPOINTMENT_REQUEST_SELECT)
    .eq('id', requestId)
    .eq('tenant_id', tenantId)
    .single();
  if (error) throw new Error(`Richiesta aggiornata ma non rileggibile: ${error.message}`);
  return mapAppointmentRequest(data);
};

export const proposeAppointmentRequestAlternatives = async (requestId, alternatives) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (![2, 3].includes(alternatives?.length)) {
    throw new Error('Scegli due o tre alternative');
  }
  const { error: rpcError } = await supabase.rpc('propose_appointment_request_alternatives', {
    p_request_id: requestId,
    p_alternatives: alternatives,
  });
  if (rpcError) throw new Error(`Non riesco a registrare le alternative: ${rpcError.message}`);
  const { data, error } = await supabase.from('appointment_requests')
    .select(APPOINTMENT_REQUEST_SELECT)
    .eq('id', requestId)
    .eq('tenant_id', tenantId)
    .single();
  if (error) throw new Error(`Alternative registrate ma non rileggibili: ${error.message}`);
  return mapAppointmentRequest(data);
};

const getStaffAppointment = async (appointmentId, tenantId) => {
  const { data, error } = await supabase.from('appointments')
    .select('id, pet_id, tenant_id, status, approval_status, scheduled_at, duration_minutes')
    .eq('id', appointmentId).eq('tenant_id', tenantId).single();
  if (error) throw error;
  return data;
};

export const getAppointmentForVisit = async (appointmentId) => {
  const { tenantId } = await requireStaff();
  return getStaffAppointment(appointmentId, tenantId);
};

export const updateAppointmentStatus = async (appointmentId, status) => {
  assertDemoWriteAllowed();
  await requireStaff();
  if (!APPOINTMENT_STATUSES.includes(status)) throw new Error('Stato appuntamento non valido');
  const { data, error } = await supabase.rpc('set_staff_appointment_status', {
    p_appointment_id: appointmentId,
    p_status: status,
  });
  if (error) throwAppointmentWriteError(error, 'Non riesco ad aggiornare lo stato');
  return data;
};

export const updateAppointmentApproval = async (appointmentId, approvalStatus) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (!['approved', 'rejected'].includes(approvalStatus)) throw new Error('Puoi solo approvare o rifiutare');
  const appointment = await getStaffAppointment(appointmentId, tenantId);
  if (appointment.approval_status === approvalStatus) return appointment;
  const status = approvalStatus === 'rejected'
    ? 'cancelled'
    : appointment.status === 'cancelled' ? 'scheduled' : appointment.status;
  const { data, error } = await supabase.from('appointments')
    .update({ approval_status: approvalStatus, status, updated_at: new Date().toISOString() })
    .eq('id', appointmentId).eq('tenant_id', tenantId).select(APPOINTMENT_SELECT).single();
  if (error) throwAppointmentWriteError(error, 'Non riesco ad aggiornare la richiesta');
  return mapAppointment(data);
};

export const updateAppointmentSchedule = async (appointmentId, updates) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (!updates?.scheduled_at) throw new Error('La nuova data e obbligatoria');
  const appointment = await getStaffAppointment(appointmentId, tenantId);
  if (appointment.approval_status === 'rejected') throw new Error('Non puoi spostare uno slot rifiutato');
  const { data, error } = await supabase.from('appointments').update({
    scheduled_at: updates.scheduled_at,
    duration_minutes: Number(updates.duration_minutes) || appointment.duration_minutes,
    updated_at: new Date().toISOString(),
  }).eq('id', appointmentId).eq('tenant_id', tenantId).select(APPOINTMENT_SELECT).single();
  if (error) throwAppointmentWriteError(error, "Non riesco a spostare l'appuntamento");
  return mapAppointment(data);
};

export const deleteAppointment = async (appointmentId) => {
  assertDemoWriteAllowed();
  await requireStaff();
  const { data, error } = await supabase.rpc('delete_staff_appointment', {
    p_appointment_id: appointmentId,
  });
  if (error) throwAppointmentDeleteError(error);
  return data;
};

export const exportData = async () => {
  const pets = await getAllPets();
  return {
    exportDate: new Date().toISOString(), petsCount: pets.length, clientsCount: pets.length,
    visitsCount: pets.reduce((sum, pet) => sum + pet.visits.length, 0), data: pets,
  };
};

export const getClientPromos = (client) => {
  const count = client.visits?.length || 0;
  if (count >= 10) return { count, discount: 20, message: 'Sconto 20%!' };
  if (count >= 5) return { count, discount: 10, message: 'Sconto 10%!' };
  return { count, discount: 0, message: count ? `${10 - count} visite per lo sconto!` : '' };
};

export const getRomeDate = (value = new Date()) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(value)).map(({ type, value: part }) => [type, part]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

export const getRomeDayStart = (value = new Date()) => {
  const midnight = Date.parse(`${getRomeDate(value)}T00:00:00Z`);
  const wallClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  let instant = midnight;
  // Resolve Rome's midnight, not the current UTC offset (which can change that day).
  for (let pass = 0; pass < 2; pass += 1) {
    const p = Object.fromEntries(wallClock.formatToParts(new Date(instant))
      .map(({ type, value: part }) => [type, part]));
    const displayed = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);
    instant += midnight - displayed;
  }
  return new Date(instant).toISOString();
};

const readUpcomingPetAppointments = async (tenantId, petId) => {
  const from = getRomeDayStart();
  const rows = [];
  let total;
  do {
    const { data, error, count } = await supabase.from('appointments')
      .select(APPOINTMENT_SELECT, { count: 'exact' })
      .eq('pet_id', petId).eq('tenant_id', tenantId)
      .eq('status', 'scheduled').eq('approval_status', 'approved')
      .gte('scheduled_at', from).order('scheduled_at').order('id')
      .range(rows.length, rows.length + 999);
    if (error) throw error;
    total = count ?? data.length;
    if (!data.length && rows.length < total) throw new Error('Agenda incompleta: ricarica la scheda');
    rows.push(...data);
  } while (rows.length < total);
  return rows.map(mapAppointment);
};

export const getClientById = async (petId) => {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('Utente non autenticato');
    const profile = await getUserProfile(user.id);
    const pet = await getPetById(petId, profile?.tenant_id || null);
    const [pointsResult, absencesResult, upcomingAppointments, openRequests] = await Promise.all([
      supabase.from('reward_points').select('*')
        .eq('pet_id', petId).eq('tenant_id', pet.tenant_id).order('created_at', { ascending: false }),
      supabase.from('appointments').select('id, scheduled_at, status')
        .eq('pet_id', petId).eq('tenant_id', pet.tenant_id).eq('status', 'no_show')
        .order('scheduled_at', { ascending: false }),
      readUpcomingPetAppointments(pet.tenant_id, petId),
      readPendingAppointmentRequests(pet.tenant_id, petId),
    ]);
    if (pointsResult.error) throw pointsResult.error;
    if (absencesResult.error) throw absencesResult.error;
    return {
      ...pet,
      rewardPoints: pointsResult.data || [],
      rewardPointsTotal: (pointsResult.data || []).reduce((sum, item) => sum + Number(item.points || 0), 0),
      noShowAppointments: absencesResult.data || [],
      upcomingAppointments,
      openRequests,
    };
  } catch (error) {
    throw new Error(`Non riesco a caricare il pet: ${error.message}`);
  }
};

export const getClientCardByToken = async (qrToken) => {
  if (!qrToken) throw new Error('QR token non valido');
  const { tenantId } = await requireStaff();
  const { data, error } = await supabase.from('pets').select(PET_SELECT)
    .eq('tenant_id', tenantId).eq('qr_token', qrToken).single();
  if (error) throw new Error(`Non riesco a caricare la card: ${error.message}`);
  const pet = mapPet(data);
  const [{ data: nextAppointment }, { data: points, error: pointsError }] = await Promise.all([
    supabase.from('appointments').select('id, scheduled_at, duration_minutes, status, notes')
      .eq('pet_id', pet.id).gte('scheduled_at', new Date().toISOString()).order('scheduled_at').limit(1).maybeSingle(),
    supabase.from('reward_points').select('points').eq('pet_id', pet.id),
  ]);
  if (pointsError) throw pointsError;
  return {
    ...pet, nextAppointment: nextAppointment || null, lastVisit: pet.visits[0] || null,
    visitsCount: pet.visits.length,
    rewardPointsTotal: (points || []).reduce((sum, item) => sum + Number(item.points || 0), 0),
  };
};

export const getPublicPetCardByToken = async (qrToken) => {
  if (!qrToken) throw new Error('QR token non valido');
  const { data, error } = await supabase.rpc('get_public_pet_card', { p_qr_token: qrToken });
  if (error) throw new Error(`Non riesco a caricare la card pubblica: ${error.message}`);
  if (!data) throw new Error('Card cliente non disponibile');
  return data;
};

export const getPublicSalonIdentity = async () => {
  const { data, error } = await supabase.rpc('get_public_salon_identity', {
    p_tenant_slug: PILOT_TENANT_SLUG,
  });
  if (error) throw new Error(`Non riesco a caricare il contatto del salone: ${error.message}`);
  return data || null;
};

const normalizePromotionPayload = (input = {}) => {
  const title = String(input.title || '').trim();
  const body = String(input.body || '').trim() || null;
  const ctaLabel = String(input.cta_label || '').trim() || null;
  const ctaUrl = String(input.cta_url || '').trim() || null;
  const validFrom = input.valid_from ? new Date(input.valid_from) : null;
  const validTo = input.valid_to ? new Date(input.valid_to) : null;

  if (!title) throw new Error('Il titolo della promozione e obbligatorio.');
  if (validFrom && Number.isNaN(validFrom.getTime())) throw new Error('Data di inizio non valida.');
  if (validTo && Number.isNaN(validTo.getTime())) throw new Error('Data di fine non valida.');
  if (validFrom && validTo && validTo <= validFrom) {
    throw new Error('La fine della promozione deve essere successiva all inizio.');
  }
  if (Boolean(ctaLabel) !== Boolean(ctaUrl)) {
    throw new Error('Testo e indirizzo del pulsante vanno compilati insieme.');
  }
  if (ctaUrl && !ctaUrl.startsWith('/') && !/^https?:\/\//i.test(ctaUrl)) {
    throw new Error('L indirizzo del pulsante deve iniziare con /, http:// oppure https://.');
  }

  return {
    title,
    body,
    image_url: String(input.image_url || '').trim() || null,
    valid_from: validFrom?.toISOString() || null,
    valid_to: validTo?.toISOString() || null,
    cta_label: ctaLabel,
    cta_url: ctaUrl,
    is_active: input.is_active !== false,
  };
};

export const getStaffPromotions = async () => {
  const { tenantId } = await requireStaff();
  const { data, error } = await supabase
    .from('promotions')
    .select(PROMOTION_SELECT)
    .eq('tenant_id', tenantId)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw new Error(`Non riesco a caricare le promozioni: ${error.message}`);
  return data || [];
};

export const getActivePromotionCount = async () => {
  const { tenantId } = await requireStaff();
  const nowIso = new Date().toISOString();
  const { count, error } = await supabase
    .from('promotions')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .or(`valid_from.is.null,valid_from.lte.${nowIso}`)
    .or(`valid_to.is.null,valid_to.gte.${nowIso}`);
  if (error) throw new Error(`Non riesco a contare le promozioni attive: ${error.message}`);
  return count || 0;
};

export const createStaffPromotion = async (input) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (input.imageFile) validatePromotionImageFile(input.imageFile);
  const payload = normalizePromotionPayload({ ...input, image_url: null });
  const { data: last, error: orderError } = await supabase
    .from('promotions')
    .select('display_order')
    .eq('tenant_id', tenantId)
    .order('display_order', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (orderError) throw new Error(`Non riesco a preparare l ordine: ${orderError.message}`);

  const { data, error } = await supabase
    .from('promotions')
    .insert({ ...payload, tenant_id: tenantId, display_order: Number(last?.display_order || 0) + 10 })
    .select(PROMOTION_SELECT)
    .single();
  if (error) throw new Error(`Non riesco a creare la promozione: ${error.message}`);
  if (!input.imageFile) return data;
  try {
    return await uploadPromotionImage({ promotion: data, tenantId, file: input.imageFile });
  } catch {
    return {
      ...data,
      imageUploadError: "La promozione è stata salvata, ma non è stato possibile caricare l'immagine.",
    };
  }
};

export const updateStaffPromotion = async (promotionId, input) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  if (input.imageFile) validatePromotionImageFile(input.imageFile);
  const previousImageUrl = String(input.original_image_url ?? input.image_url ?? '').trim() || null;
  const removeImage = Boolean(input.remove_image);
  const payload = normalizePromotionPayload({
    ...input,
    image_url: removeImage ? null : previousImageUrl,
  });
  const { data, error } = await supabase
    .from('promotions')
    .update(payload)
    .eq('id', promotionId)
    .eq('tenant_id', tenantId)
    .select(PROMOTION_SELECT)
    .maybeSingle();
  if (error) throw new Error(`Non riesco a modificare la promozione: ${error.message}`);
  if (!data) throw new Error('Promozione non trovata o accesso negato.');
  if (removeImage && previousImageUrl) {
    try {
      return await removePromotionImage({ promotion: data, tenantId, previousImageUrl });
    } catch (removeError) {
      return {
        ...(removeError.restoredPromotion || data),
        imageUploadError: "La promozione è stata salvata, ma non è stato possibile rimuovere l'immagine.",
      };
    }
  }
  if (!input.imageFile) return data;
  try {
    return await uploadPromotionImage({
      promotion: data,
      tenantId,
      file: input.imageFile,
      previousImageUrl,
    });
  } catch {
    return {
      ...data,
      imageUploadError: "La promozione è stata salvata, ma non è stato possibile caricare l'immagine.",
    };
  }
};

export const reorderStaffPromotions = async (orderedIds) => {
  assertDemoWriteAllowed();
  const { tenantId } = await requireStaff();
  const sourceIds = Array.isArray(orderedIds) ? orderedIds : [];
  const ids = [...new Set(sourceIds.filter(Boolean))];
  if (ids.length !== sourceIds.length) throw new Error('Ordine promozioni non valido.');

  const { data: owned, error: ownedError } = await supabase
    .from('promotions')
    .select('id')
    .eq('tenant_id', tenantId)
    .in('id', ids);
  if (ownedError) throw new Error(`Non riesco a verificare l ordine: ${ownedError.message}`);
  if ((owned || []).length !== ids.length) throw new Error('Una promozione non appartiene al salone.');

  const { error } = await supabase.rpc('reorder_promotions', { p_ids: ids });
  if (error) throw new Error(`Non riesco a riordinare le promozioni: ${error.message}`);
};

const readVisitPages = async (tenantId, selection, { from = null, to = null } = {}) => {
  const rows = [];
  let total;
  do {
    let query = supabase.from('visits').select(selection, { count: 'exact' }).eq('tenant_id', tenantId);
    if (from && to) query = query.gte('date', from).lte('date', to);
    const { data, error, count } = await query.order('date').order('id')
      .range(rows.length, rows.length + 999);
    if (error) throw error;
    if (count == null) throw new Error('Conteggio delle visite non disponibile');
    total = count;
    if (!data.length && rows.length < total) throw new Error('Lettura delle visite incompleta');
    rows.push(...data);
  } while (rows.length < total);
  return rows;
};

export const getCalendarVisitIndex = async () => {
  const { tenantId } = await requireStaff();
  return readVisitPages(tenantId, 'pet_id, date');
};

export const getRevenueReportData = async ({ from = null, to = null } = {}) => {
  if (Boolean(from) !== Boolean(to)) throw new Error('Intervallo report incompleto');
  const { tenantId } = await requireStaff();
  let data;
  try {
    data = await readVisitPages(tenantId, `
    id, pet_id, tenant_id, date, treatments, issues, financials:visit_financials(cost, discount_percent),
    pet:pets(id, name, breed, photo_url, customer:customers(id, first_name, last_name, phone))
  `, { from, to });
  } catch (error) {
    throw new Error(`Non riesco a caricare il report incassi: ${error.message}`);
  }
  return data.map((visit) => {
    const pet = mapPet(relation(visit.pet));
    return { ...mapVisit(visit), pet, client: pet };
  });
};
