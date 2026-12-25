export const MP_XYZ=[
 ['Bengaluru master plan 2015','https://mapwarper.net/layers/tile/2147/{z}/{x}/{y}.png',12.9799,77.5806,0.45],
 ['Goa regional plan','https://mapwarper.net/layers/tile/2054/{z}/{x}/{y}.png',15.3576,73.9897,0.85],
 ['Gurgaon master plan','https://mapwarper.net/maps/tile/58486/{z}/{x}/{y}.png',28.4595,77.0266,0.16],
 ['Nashik development plan (older)','https://mapwarper.net/maps/tile/101533/{z}/{x}/{y}.png',19.9915,73.8093,0.25]];
export const MP_COG=[['Delhi 2041',28.61,77.21],['Mumbai City DP 2034',19.08,72.88],['Navi Mumbai (NMMC DP)',19.03,73.02],['Thane City',19.22,72.98],['Vasai-Virar',19.39,72.84],['Bhiwandi Area (MMRDA)',19.30,73.06],['Panvel City',18.99,73.12],['Ulhasnagar',19.22,73.16],['Pune City',18.52,73.86],['Pimpri-Chinchwad',18.63,73.80],['Pune Region (PMRDA)',18.52,73.86],['Nagpur City & Region',21.15,79.09],['Nashik City DP',19.99,73.79],['Chh. Sambhajinagar DP',19.88,75.34],['Akola DP',20.70,77.00],['Solapur DP-41',17.66,75.91],['Sangli-Miraj-Kupwad',16.85,74.58],['Dahanu Town',19.97,72.73],['Hyderabad Core (GHMC)',17.39,78.49],['Hyderabad Region + HMDA Outer',17.39,78.49],['Chennai City (CMDA)',13.08,80.27],['Chennai Region',13.08,80.27],['Bengaluru 2031 (draft, not in force)',12.97,77.59],['Ahmedabad Region (AUDA)',23.02,72.57],['Chandigarh',30.73,76.78],['Amaravati',16.51,80.52],['Kolkata New Town',22.58,88.46],['Srinagar',34.08,74.80],['Navi Mumbai CIDCO Nodal',19.03,73.02]];
/* ISRO Bhuvan land-use layer for each state, by layer code. Checked in December 2026 at one city per state.
   Left out because the layer was empty there: Bihar, Chandigarh, Ladakh, Dadra and Nagar Haveli, Daman and Diu. */
const LANDUSE={'Andaman and Nicobar Islands':'AN','Andhra Pradesh':'AP','Telangana':'AP','Arunachal Pradesh':'AR','Assam':'AS','Chhattisgarh':'CG1','Delhi':'DL','Goa':'GA','Gujarat':'GJ','Himachal Pradesh':'HP','Haryana':'HR','Jharkhand':'JH','Jammu and Kashmir':'JK','Karnataka':'KA','Kerala':'KL','Maharashtra':'MH','Meghalaya':'ML','Manipur':'MN','Madhya Pradesh':'MP','Mizoram':'MZ','Nagaland':'NL','Odisha':'OR','Punjab':'PB','Puducherry':'PY1','Rajasthan':'RJ1','Sikkim':'SK','Tamil Nadu':'TN','Tripura':'TR','Uttarakhand':'UK','Uttar Pradesh':'UP','West Bengal':'WB'};
export const landuseFor=state=>LANDUSE[state]?`basemap:${LANDUSE[state]}_LULC`:null;
export function mpXyzFor(lat,lon){return MP_XYZ.find(m=>Math.abs(lat-m[2])<m[4]&&Math.abs(lon-m[3])<m[4]/Math.cos(lat*Math.PI/180))||null;}
export function mpCogFor(lat,lon){return MP_COG.filter(m=>Math.abs(lat-m[1])<0.55&&Math.abs(lon-m[2])<0.55).map(m=>m[0]);}

