/* Verified 2026 — state RERA directory */
export const RERA = {
  "Karnataka":{u:"https://rera.karnataka.gov.in/",n:"K-RERA (Karnataka)",s:"https://rera.karnataka.gov.in/viewAllProjects"},
  "Maharashtra":{u:"https://maharera.maharashtra.gov.in/",n:"MahaRERA"},
  "Delhi":{u:"https://rera.delhi.gov.in/",n:"Delhi RERA",s:"https://www.erera.co.in/"},
  "Uttar Pradesh":{u:"https://www.up-rera.in/",n:"UP-RERA"},
  "Telangana":{u:"https://rera.telangana.gov.in/",n:"TG-RERA",s:"https://rerait.telangana.gov.in/"},
  "Tamil Nadu":{u:"https://rera.tn.gov.in/",n:"TN-RERA"},
  "Gujarat":{u:"https://gujrera.gujarat.gov.in/",n:"GujRERA"},
  "Haryana":{u:"https://haryanarera.gov.in/",n:"HARERA",s:"https://hareraggm.gov.in/"},
  "Rajasthan":{u:"https://rera.rajasthan.gov.in/",n:"RERA Rajasthan"},
  "Madhya Pradesh":{u:"https://www.rera.mp.gov.in/",n:"RERA MP"},
  "Kerala":{u:"https://rera.kerala.gov.in/",n:"K-RERA (Kerala)"},
  "Andhra Pradesh":{u:"https://rera.ap.gov.in/",n:"AP-RERA"},
  "Punjab":{u:"https://rera.punjab.gov.in/",n:"RERA Punjab"},
  "West Bengal":{u:"https://rera.wb.gov.in/",n:"WB-RERA"},
  "Odisha":{u:"https://rera.odisha.gov.in/",n:"ORERA"},
  "Bihar":{u:"https://rera.bihar.gov.in/",n:"RERA Bihar"},
  "Chhattisgarh":{u:"https://rera.cgstate.gov.in/",n:"RERA Chhattisgarh"},
  "Goa":{u:"https://rera.goa.gov.in/",n:"Goa RERA"},
  "Assam":{u:"https://rera.assam.gov.in/",n:"RERA Assam"},
  "Jharkhand":{u:"https://jharera.jharkhand.gov.in/",n:"JharRERA"},
  "Uttarakhand":{u:"https://ukrera.org.in/",n:"RERA Uttarakhand"},
  "Himachal Pradesh":{u:"https://hprera.in/WebSite/Home",n:"HP-RERA"},
  "Chandigarh":{u:"https://rera.chandigarh.gov.in/",n:"RERA Chandigarh"},
  "Jammu and Kashmir":{u:"https://rera.jk.gov.in/",n:"JK-RERA"},
  "Tripura":{u:"https://rera.tripura.gov.in/",n:"RERA Tripura"}
};
/* dependent jurisdictions -> parent authority */
export const RERA_DEP = [
  [/andaman/i, {u:"https://rera.tn.gov.in/",n:"TN-RERA (covers Andaman & Nicobar)"}],
  [/dadra|nagar haveli|daman|diu/i, {u:"https://maharera.maharashtra.gov.in/",n:"MahaRERA (covers DNH & DD)"}]
];
/* states/UTs with no operational searchable portal */
export const RERA_NONE = /ladakh|lakshadweep|puducherry|meghalaya|mizoram|nagaland|arunachal|sikkim|manipur/i;
export function resolveRERA(state){
  if(!state) return {type:'unknown'};
  if(RERA[state]) return {type:'state',...RERA[state]};
  for(const [rx,v] of RERA_DEP){ if(rx.test(state)) return {type:'dependent',...v}; }
  if(RERA_NONE.test(state)) return {type:'none',state};
  return {type:'unknown',state};
}