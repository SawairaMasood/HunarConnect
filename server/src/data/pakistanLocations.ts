export interface DistrictInfo {
  name: string;
  province: string;
  tehsils: string[];
  isPilot?: boolean;
  lat?: number;
  lng?: number;
}

export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
  'Islamabad Capital Territory',
] as const;

export const PAKISTAN_DISTRICTS: DistrictInfo[] = [
  {
    name: 'Chakwal',
    province: 'Punjab',
    tehsils: ['Chakwal', 'Talagang', 'Choa Saidan Shah', 'Kallar Kahar', 'Lawa'],
    isPilot: true,
    lat: 32.9328,
    lng: 72.863,
  },
  {
    name: 'Rawalpindi',
    province: 'Punjab',
    tehsils: ['Rawalpindi', 'Gujar Khan', 'Taxila', 'Kahuta', 'Murree', 'Kallar Syedan'],
    lat: 33.5651,
    lng: 73.0169,
  },
  {
    name: 'Jhelum',
    province: 'Punjab',
    tehsils: ['Jhelum', 'Pind Dadan Khan', 'Sohawa', 'Dina'],
    lat: 32.9425,
    lng: 73.7257,
  },
  {
    name: 'Attock',
    province: 'Punjab',
    tehsils: ['Attock', 'Fateh Jang', 'Hassan Abdal', 'Hazro', 'Jand', 'Pindi Gheb'],
    lat: 33.7687,
    lng: 72.3607,
  },
  {
    name: 'Multan',
    province: 'Punjab',
    tehsils: ['Multan City', 'Multan Saddar', 'Shujabad', 'Jalalpur Pirwala'],
    lat: 30.1575,
    lng: 71.5249,
  },
  {
    name: 'Bahawalpur',
    province: 'Punjab',
    tehsils: ['Bahawalpur', 'Ahmadpur East', 'Hasilpur', 'Khairpur Tamewali', 'Yazman'],
    lat: 29.3956,
    lng: 71.6836,
  },
  {
    name: 'Thatta',
    province: 'Sindh',
    tehsils: ['Thatta', 'Mirpur Sakro', 'Ghorabari', 'Keti Bunder'],
    lat: 24.7475,
    lng: 67.9235,
  },
  {
    name: 'Tharparkar',
    province: 'Sindh',
    tehsils: ['Mithi', 'Islamkot', 'Chachro', 'Diplo', 'Nagarparkar'],
    lat: 24.74,
    lng: 69.8,
  },
  {
    name: 'Sukkur',
    province: 'Sindh',
    tehsils: ['Sukkur', 'Rohri', 'Pano Akil', 'Salehpat'],
    lat: 27.7052,
    lng: 68.8574,
  },
  {
    name: 'Swat',
    province: 'Khyber Pakhtunkhwa',
    tehsils: ['Mingora', 'Matta', 'Kabal', 'Bahrain', 'Khwazakhela', 'Charbagh'],
    lat: 35.2227,
    lng: 72.4258,
  },
  {
    name: 'Abbottabad',
    province: 'Khyber Pakhtunkhwa',
    tehsils: ['Abbottabad', 'Havelian', 'Lora', 'Lower Tanawal'],
    lat: 34.1688,
    lng: 73.2215,
  },
  {
    name: 'Chitral',
    province: 'Khyber Pakhtunkhwa',
    tehsils: ['Chitral', 'Drosh', 'Mastuj'],
    lat: 35.8518,
    lng: 71.7864,
  },
  {
    name: 'Gwadar',
    province: 'Balochistan',
    tehsils: ['Gwadar', 'Pasni', 'Ormara', 'Jiwani'],
    lat: 25.1216,
    lng: 62.3254,
  },
  {
    name: 'Quetta',
    province: 'Balochistan',
    tehsils: ['Quetta City', 'Quetta Saddar', 'Panjpai'],
    lat: 30.1798,
    lng: 66.975,
  },
  {
    name: 'Gilgit',
    province: 'Gilgit-Baltistan',
    tehsils: ['Gilgit', 'Danyor', 'Juglot'],
    lat: 35.9208,
    lng: 74.308,
  },
  {
    name: 'Hunza',
    province: 'Gilgit-Baltistan',
    tehsils: ['Aliabad', 'Gojal'],
    lat: 36.3167,
    lng: 74.65,
  },
  {
    name: 'Muzaffarabad',
    province: 'Azad Jammu & Kashmir',
    tehsils: ['Muzaffarabad', 'Naseerabad'],
    lat: 34.37,
    lng: 73.4711,
  },
  {
    name: 'Islamabad',
    province: 'Islamabad Capital Territory',
    tehsils: ['Islamabad Urban', 'Islamabad Rural'],
    lat: 33.6844,
    lng: 73.0479,
  },
];
