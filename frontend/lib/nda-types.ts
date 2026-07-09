export interface PartyDetails {
  company: string;
  printName: string;
  title: string;
  noticeAddress: string;
  signatureName: string;
  date: string;
}

export interface NdaFormValues {
  purpose: string;
  effectiveDate: string;
  mndaTermType: "expires" | "perpetual";
  mndaTermYears: string;
  confidentialityTermType: "years" | "perpetual";
  confidentialityTermYears: string;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
  party1: PartyDetails;
  party2: PartyDetails;
}

const emptyParty: PartyDetails = {
  company: "",
  printName: "",
  title: "",
  noticeAddress: "",
  signatureName: "",
  date: "",
};

export const defaultNdaFormValues: NdaFormValues = {
  purpose: "Evaluating whether to enter into a business relationship with the other party.",
  effectiveDate: "",
  mndaTermType: "expires",
  mndaTermYears: "1",
  confidentialityTermType: "years",
  confidentialityTermYears: "1",
  governingLaw: "",
  jurisdiction: "",
  modifications: "",
  party1: { ...emptyParty },
  party2: { ...emptyParty },
};
