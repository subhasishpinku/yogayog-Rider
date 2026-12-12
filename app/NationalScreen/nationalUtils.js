export const serviceId = 4;
export const subServiceId = 5;
export const packageTypeId = 1;

export const normalizeLocation = (item = {}) => ({
  id: item.id,
  name: String(item.name || ''),
  mobile: String(item.mobile || item.phone || item.phone_number || ''),
  address: String(item.street || item.address || item.full_address || ''),
  houseNo: String(item.house_no ?? item.house_numb ?? item.house_number ?? ''),
  city: String(item.city || item.district || ''),
  state: String(item.state || ''),
  pincode: String(item.pin || item.pincode || ''),
  lat: Number.isFinite(Number(item.lat)) ? Number(item.lat) : null,
  lng: Number.isFinite(Number(item.lon ?? item.lng)) ? Number(item.lon ?? item.lng) : null,
  flag: String(item.flag || '').toLowerCase(),
});

export const displayAddress = (location = {}) => [
  location.houseNo,
  location.address,
  location.city,
  location.state,
  location.pincode,
].filter(Boolean).join(', ');

export const orderLocation = (location = {}) => ({
  name: location.name || '', mobile: location.mobile || '',
  address: location.address || '', house_no: location.houseNo || '',
  city: location.city || '', state: location.state || '',
  pincode: location.pincode || '', lat: location.lat || 0,
  lng: location.lng || 0, country: 'India',
});

export const amountFromRate = (rate = {}) => Number(rate.price || rate.final_price || rate.total_price || 0);
