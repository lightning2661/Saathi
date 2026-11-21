/**
 * Major government hospitals, bundled with the app.
 *
 * There is deliberately no hospital API here: a lookup service would receive
 * the person's coordinates, which is exactly the thing this product promises
 * not to do. This list is small, checked against public hospital directories,
 * and only used to rank the nearest few; the Directions link opens a map
 * search by name so the map provider resolves the exact gate.
 *
 * Coordinates are city-level and good enough to rank the nearest hospital, not
 * to navigate to a building.
 */
export interface GovHospital {
  id: string;
  name: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
  /** Emergency short code or landline where published. */
  phone?: string;
}

export const GOV_HOSPITALS: GovHospital[] = [
  { id: 'aiims-delhi', name: 'AIIMS, Ansari Nagar', city: 'New Delhi', state: 'Delhi', lat: 28.5672, lon: 77.21 },
  { id: 'safdarjung', name: 'Safdarjung Hospital', city: 'New Delhi', state: 'Delhi', lat: 28.5685, lon: 77.2066 },
  { id: 'lnjp', name: 'Lok Nayak Hospital (LNJP)', city: 'New Delhi', state: 'Delhi', lat: 28.6395, lon: 77.237 },
  { id: 'rml', name: 'Dr RML Hospital', city: 'New Delhi', state: 'Delhi', lat: 28.6385, lon: 77.209 },
  { id: 'gtb-delhi', name: 'GTB Hospital, Dilshad Garden', city: 'Delhi', state: 'Delhi', lat: 28.683, lon: 77.307 },

  { id: 'jj-mumbai', name: 'Sir J.J. Hospital', city: 'Mumbai', state: 'Maharashtra', lat: 18.963, lon: 72.8332 },
  { id: 'kem-mumbai', name: 'KEM Hospital, Parel', city: 'Mumbai', state: 'Maharashtra', lat: 19.002, lon: 72.8418 },
  { id: 'sion-mumbai', name: 'Lokmanya Tilak (Sion) Hospital', city: 'Mumbai', state: 'Maharashtra', lat: 19.043, lon: 72.862 },
  { id: 'nair-mumbai', name: 'B.Y.L. Nair Hospital', city: 'Mumbai', state: 'Maharashtra', lat: 18.969, lon: 72.824 },
  { id: 'sassoon-pune', name: 'Sassoon General Hospital', city: 'Pune', state: 'Maharashtra', lat: 18.526, lon: 73.872 },
  { id: 'gmch-nagpur', name: 'Government Medical College & Hospital', city: 'Nagpur', state: 'Maharashtra', lat: 21.139, lon: 79.088 },

  { id: 'rgggh-chennai', name: 'Rajiv Gandhi Government General Hospital', city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lon: 80.275, phone: '104' },
  { id: 'stanley-chennai', name: 'Stanley Medical College Hospital', city: 'Chennai', state: 'Tamil Nadu', lat: 13.106, lon: 80.288 },
  { id: 'kilpauk-chennai', name: 'Kilpauk Medical College Hospital', city: 'Chennai', state: 'Tamil Nadu', lat: 13.077, lon: 80.242 },
  { id: 'cmc-coimbatore', name: 'Coimbatore Medical College Hospital', city: 'Coimbatore', state: 'Tamil Nadu', lat: 11.018, lon: 76.99 },
  { id: 'rajaji-madurai', name: 'Government Rajaji Hospital', city: 'Madurai', state: 'Tamil Nadu', lat: 9.925, lon: 78.13 },
  { id: 'gmkmch-salem', name: 'Government Mohan Kumaramangalam Medical College Hospital', city: 'Salem', state: 'Tamil Nadu', lat: 11.664, lon: 78.146 },
  { id: 'tvm-mch', name: 'Government Medical College Hospital', city: 'Thiruvananthapuram', state: 'Kerala', lat: 8.524, lon: 76.92 },
  { id: 'ernakulam-general', name: 'Ernakulam General Hospital', city: 'Kochi', state: 'Kerala', lat: 9.97, lon: 76.285 },
  { id: 'jipmer', name: 'JIPMER', city: 'Puducherry', state: 'Puducherry', lat: 11.95, lon: 79.8 },

  { id: 'victoria-bengaluru', name: 'Victoria Hospital', city: 'Bengaluru', state: 'Karnataka', lat: 12.961, lon: 77.574 },
  { id: 'bowring-bengaluru', name: 'Bowring & Lady Curzon Hospital', city: 'Bengaluru', state: 'Karnataka', lat: 12.976, lon: 77.601 },
  { id: 'kims-bengaluru', name: 'KIMS Hospital, Jayanagar', city: 'Bengaluru', state: 'Karnataka', lat: 12.94, lon: 77.59 },
  { id: 'kr-mysuru', name: 'K.R. Hospital', city: 'Mysuru', state: 'Karnataka', lat: 12.305, lon: 76.655 },
  { id: 'osmania', name: 'Osmania General Hospital', city: 'Hyderabad', state: 'Telangana', lat: 17.371, lon: 78.474 },
  { id: 'gandhi-hyd', name: 'Gandhi Hospital, Secunderabad', city: 'Hyderabad', state: 'Telangana', lat: 17.423, lon: 78.472 },
  { id: 'ggch-vijayawada', name: 'Government General Hospital', city: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.508, lon: 80.648 },
  { id: 'king-george', name: 'King George Hospital', city: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.704, lon: 83.297 },

  { id: 'sskm-kolkata', name: 'SSKM (PG) Hospital', city: 'Kolkata', state: 'West Bengal', lat: 22.538, lon: 88.343 },
  { id: 'medical-college-kolkata', name: 'Medical College & Hospital', city: 'Kolkata', state: 'West Bengal', lat: 22.577, lon: 88.362 },
  { id: 'nrs-kolkata', name: 'NRS Medical College & Hospital', city: 'Kolkata', state: 'West Bengal', lat: 22.581, lon: 88.366 },

  { id: 'scb-cuttack', name: 'SCB Medical College & Hospital', city: 'Cuttack', state: 'Odisha', lat: 20.472, lon: 85.883 },
  { id: 'aiims-bhubaneswar', name: 'AIIMS Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', lat: 20.23, lon: 85.78 },
  { id: 'gmch-guwahati', name: 'Gauhati Medical College & Hospital', city: 'Guwahati', state: 'Assam', lat: 26.144, lon: 91.75 },
  { id: 'pmch-patna', name: 'Patna Medical College & Hospital', city: 'Patna', state: 'Bihar', lat: 25.612, lon: 85.145 },
  { id: 'aiims-patna', name: 'AIIMS Patna', city: 'Patna', state: 'Bihar', lat: 25.56, lon: 85.04 },

  { id: 'kgmu-lucknow', name: 'King George Medical University (KGMU)', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.869, lon: 80.912 },
  { id: 'balrampur-lucknow', name: 'Balrampur Hospital', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.865, lon: 80.96 },
  { id: 'gsvm-kanpur', name: 'GSVM Medical College', city: 'Kanpur', state: 'Uttar Pradesh', lat: 26.473, lon: 80.293 },
  { id: 'bhu-varanasi', name: 'Sir Sunderlal Hospital, BHU', city: 'Varanasi', state: 'Uttar Pradesh', lat: 25.267, lon: 82.992 },
  { id: 'sms-jaipur', name: 'SMS Hospital', city: 'Jaipur', state: 'Rajasthan', lat: 26.905, lon: 75.813 },
  { id: 'aiims-jodhpur', name: 'AIIMS Jodhpur', city: 'Jodhpur', state: 'Rajasthan', lat: 26.248, lon: 73.01 },

  { id: 'hamidia-bhopal', name: 'Hamidia Hospital', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.26, lon: 77.405 },
  { id: 'aiims-bhopal', name: 'AIIMS Bhopal', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.206, lon: 77.459 },
  { id: 'my-indore', name: 'M.Y. Hospital', city: 'Indore', state: 'Madhya Pradesh', lat: 22.718, lon: 75.868 },
  { id: 'aiims-raipur', name: 'AIIMS Raipur', city: 'Raipur', state: 'Chhattisgarh', lat: 21.244, lon: 81.578 },

  { id: 'civil-ahmedabad', name: 'Civil Hospital, Asarwa', city: 'Ahmedabad', state: 'Gujarat', lat: 23.053, lon: 72.603 },
  { id: 'new-civil-surat', name: 'New Civil Hospital', city: 'Surat', state: 'Gujarat', lat: 21.185, lon: 72.835 },
  { id: 'gmc-bambolim', name: 'Goa Medical College', city: 'Bambolim', state: 'Goa', lat: 15.462, lon: 73.86 },

  { id: 'pgimer', name: 'PGIMER', city: 'Chandigarh', state: 'Chandigarh', lat: 30.765, lon: 76.775 },
  { id: 'gmch-32', name: 'Government Medical College & Hospital, Sector 32', city: 'Chandigarh', state: 'Chandigarh', lat: 30.75, lon: 76.78 },
  { id: 'gnd-amritsar', name: 'Guru Nanak Dev Hospital', city: 'Amritsar', state: 'Punjab', lat: 31.64, lon: 74.86 },
  { id: 'civil-ludhiana', name: 'Civil Hospital', city: 'Ludhiana', state: 'Punjab', lat: 30.905, lon: 75.845 },
  { id: 'igmc-shimla', name: 'Indira Gandhi Medical College', city: 'Shimla', state: 'Himachal Pradesh', lat: 31.1, lon: 77.16 },
  { id: 'doon-medical', name: 'Doon Medical College', city: 'Dehradun', state: 'Uttarakhand', lat: 30.316, lon: 78.034 },
  { id: 'smhs-srinagar', name: 'SMHS Hospital', city: 'Srinagar', state: 'Jammu & Kashmir', lat: 34.08, lon: 74.8 },

  { id: 'rims-ranchi', name: 'Rajendra Institute of Medical Sciences (RIMS)', city: 'Ranchi', state: 'Jharkhand', lat: 23.36, lon: 85.33 },
  { id: 'mgm-jamshedpur', name: 'MGM Medical College Hospital', city: 'Jamshedpur', state: 'Jharkhand', lat: 22.8, lon: 86.19 },
  { id: 'gbp-agartala', name: 'Govind Ballabh Pant Hospital', city: 'Agartala', state: 'Tripura', lat: 23.84, lon: 91.28 },
  { id: 'rims-imphal', name: 'Regional Institute of Medical Sciences', city: 'Imphal', state: 'Manipur', lat: 24.81, lon: 93.94 },
  { id: 'neigrihms', name: 'NEIGRIHMS', city: 'Shillong', state: 'Meghalaya', lat: 25.57, lon: 91.88 },
  { id: 'civil-aizawl', name: 'Civil Hospital', city: 'Aizawl', state: 'Mizoram', lat: 23.73, lon: 92.72 },
  { id: 'naga-kohima', name: 'Naga Hospital Authority', city: 'Kohima', state: 'Nagaland', lat: 25.66, lon: 94.1 },
  { id: 'trihms', name: 'Tomo Riba Institute of Health & Medical Sciences', city: 'Itanagar', state: 'Arunachal Pradesh', lat: 27.08, lon: 93.6 },
  { id: 'stnm-gangtok', name: 'STNM Hospital', city: 'Gangtok', state: 'Sikkim', lat: 27.33, lon: 88.61 },
];
