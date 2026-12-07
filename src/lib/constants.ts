export const SRI_LANKAN_BANKS = [
  "Bank of Ceylon (BOC)",
  "People's Bank",
  "Commercial Bank of Ceylon",
  "Hatton National Bank (HNB)",
  "Sampath Bank",
  "Seylan Bank",
  "Nations Trust Bank (NTB)",
  "National Development Bank (NDB)",
  "DFCC Bank",
  "Pan Asia Bank",
  "Union Bank of Colombo",
  "Amana Bank",
  "Cargills Bank",
  "National Savings Bank (NSB)",
] as const;

export const COURIER_CARRIERS = [
  {
    id: "SL_POST",
    name: "SL Post (Sri Lanka Post Speed Post / Registered Post)",
    trackingBaseUrl: "https://www.slpost.gov.lk/",
  },
  {
    id: "PROMPT_XPRESS",
    name: "Prompt Xpress",
    trackingBaseUrl: "https://www.promptxpress.lk/",
  },
  {
    id: "DOMEX",
    name: "Domex",
    trackingBaseUrl: "https://domex.lk/track",
  },
  {
    id: "CERTIS_LANKA",
    name: "Certis Lanka Courier",
    trackingBaseUrl: "https://www.certislanka.com/",
  },
  {
    id: "GRASSHOPPERS",
    name: "Grasshoppers",
    trackingBaseUrl: "https://www.grasshoppers.lk/",
  },
  {
    id: "PRONTO",
    name: "Pronto Lanka",
    trackingBaseUrl: "https://www.prontolanka.lk/",
  },
] as const;

export const DELIVERY_STEPS = [
  { key: "PACKED", label: "Packed" },
  { key: "HANDED_TO_CARRIER", label: "Handed to Courier / SL Post" },
  { key: "IN_TRANSIT", label: "In Transit" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

export const TOPMATE_PROFILE_URL = "https://topmate.io/agthineth_thathsara/";
