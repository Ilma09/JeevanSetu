import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const schemes = [
  {
    slug: 'ayushman-bharat-pm-jay',
    name: 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (AB PM-JAY)',
    authority: 'National Health Authority, Government of India',
    category: 'Health insurance',
    summary: 'A publicly funded health assurance scheme providing cashless secondary and tertiary hospitalisation to eligible beneficiary families at empanelled hospitals.',
    benefits: 'Health cover up to ₹5 lakh per eligible family per year for covered hospitalisation at empanelled hospitals. Eligibility must be checked against the official beneficiary database.',
    eligibility: [
      'Eligibility is determined using the official PM-JAY beneficiary identification process and applicable government expansion rules.',
      'A general profile match in this app is not an official eligibility decision.',
      'Check beneficiary status through the official PM-JAY portal or helpline before relying on coverage.'
    ],
    documents: ['Government-approved identity document', 'Ration/family identity documents where applicable', 'Any documents requested by the empanelled hospital or beneficiary identification system'],
    officialUrl: 'https://beneficiary.nha.gov.in/',
    sourceUrl: 'https://nha.gov.in/',
    sourceName: 'National Health Authority',
    verifiedAt: new Date('2026-11-25T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pradhan-mantri-suraksha-bima-yojana',
    name: 'Pradhan Mantri Suraksha Bima Yojana (PMSBY)',
    authority: 'Department of Financial Services, Ministry of Finance',
    category: 'Accident insurance',
    summary: 'A one-year renewable personal accident insurance scheme for eligible bank or post-office account holders.',
    benefits: '₹2 lakh for accidental death or permanent total disability and ₹1 lakh for specified permanent partial disability. Official page states an annual premium of ₹20; confirm current premium at enrolment.',
    eligibility: [
      'Individual (single or joint) account holder of a participating bank or post office.',
      'Age 18 to 70 years.',
      'Consent to join and enable premium auto-debit from the designated account.',
      'Multiple accounts do not provide multiple enrolments.'
    ],
    documents: ['Participating bank or post-office account details', 'Enrolment consent and KYC as required by the participating institution'],
    officialUrl: 'https://www.financialservices.gov.in/pmsby',
    sourceUrl: 'https://www.financialservices.gov.in/pmsby',
    sourceName: 'Department of Financial Services',
    verifiedAt: new Date('2026-11-25T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pradhan-mantri-matru-vandana-yojana',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    authority: 'Ministry of Women and Child Development',
    category: 'Maternity benefit',
    summary: 'A maternity benefit scheme providing conditional cash assistance through Direct Benefit Transfer to eligible pregnant women and lactating mothers.',
    benefits: '₹5,000 for the first living child in two instalments; ₹6,000 for the second child if the second child is a girl, subject to scheme conditions and required health-service milestones.',
    eligibility: [
      'Pregnant women and lactating mothers aged 18 years 7 months to 55 years at childbirth, meeting scheme rules and belonging to an eligible disadvantaged category.',
      'Published eligible categories include SC/ST, BPL ration-card holders, persons with specified disability, PM-JAY beneficiaries, e-Shram card holders, MGNREGA job-card holders, eligible women farmers, NFSA ration-card holders, and women with net family income below ₹8 lakh per annum.',
      'Second-child benefit is applicable only when the second child is a girl and prescribed conditions are met.',
      'Government/PSU employees and those receiving similar maternity benefits are excluded as specified in scheme rules.'
    ],
    documents: ['Beneficiary Aadhaar details as required by the portal', 'Bank or post-office account details', 'Pregnancy and antenatal-care records', 'Birth registration and immunisation records where applicable', 'Proof of an eligible category'],
    officialUrl: 'https://pmmvy.wcd.gov.in/',
    sourceUrl: 'https://www.wcd.gov.in/offerings/pradhan-mantri-matru-vandana-yojana',
    sourceName: 'Ministry of Women and Child Development',
    verifiedAt: new Date('2026-11-25T00:00:00.000Z'),
    isVerified: true
  },

  {
    slug: 'pm-kisan-samman-nidhi',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    authority: 'Department of Agriculture and Farmers Welfare, Government of India',
    category: 'Agriculture',
    summary: 'A Central Sector scheme providing income support to eligible landholding farmer families to supplement agricultural and household needs.',
    benefits: 'Eligible farmer families receive ₹6,000 per year through Direct Benefit Transfer in three equal instalments of ₹2,000, subject to scheme rules and exclusions.',
    eligibility: [
      'Eligible landholding farmer families with cultivable land recorded in their names, subject to applicable scheme guidelines.',
      'State and Union Territory authorities identify and verify eligible families.',
      'Institutional landholders and specified higher-income or professional categories are excluded under scheme rules.',
      'eKYC is mandatory for registered farmers.'
    ],
    documents: [
      'Aadhaar details',
      'Land ownership or land-record details',
      'Bank account details',
      'Mobile number',
      'Any additional documents requested during state verification'
    ],
    officialUrl: 'https://pmkisan.gov.in/',
    sourceUrl: 'https://pmkisan.gov.in/',
    sourceName: 'Department of Agriculture and Farmers Welfare',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pmay-gramin',
    name: 'Pradhan Mantri Awaas Yojana - Gramin (PMAY-G)',
    authority: 'Ministry of Rural Development, Government of India',
    category: 'Housing',
    summary: 'A rural housing programme intended to provide pucca houses with basic amenities to eligible rural households who are houseless or living in eligible inadequate housing.',
    benefits: 'Eligible beneficiaries receive financial assistance for rural house construction according to applicable location-specific government norms. Convergence with other rural development programmes may provide additional support.',
    eligibility: [
      'Eligible rural households identified through the applicable beneficiary selection and verification process.',
      'Selection is subject to current government eligibility criteria, approved lists and Gram Sabha or other prescribed verification.',
      'Final eligibility and sanction are determined by the competent government authorities.'
    ],
    documents: [
      'Identity and household details',
      'Bank account details',
      'Land or house-site details where applicable',
      'Documents requested during local verification'
    ],
    officialUrl: 'https://pmayg.nic.in/',
    sourceUrl: 'https://pmayg.nic.in/netiayHome/Document/Pahal.pdf',
    sourceName: 'Ministry of Rural Development',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pmay-urban-2',
    name: 'Pradhan Mantri Awas Yojana - Urban 2.0 (PMAY-U 2.0)',
    authority: 'Ministry of Housing and Urban Affairs, Government of India',
    category: 'Housing',
    summary: 'A housing mission supporting eligible urban families through assistance for construction, purchase or affordable rental housing under its approved verticals.',
    benefits: 'Assistance is provided through Beneficiary Led Construction, Affordable Housing in Partnership, Affordable Rental Housing and Interest Subsidy Scheme, subject to the applicable conditions.',
    eligibility: [
      'Eligible EWS, LIG and MIG households residing in urban areas.',
      'The beneficiary family should not own a pucca house anywhere in India, subject to the scheme guidelines.',
      'Income limits and conditions vary by beneficiary category and scheme vertical.',
      'A household that received a qualifying government housing benefit during the specified exclusion period may not be eligible.',
      'Final eligibility is verified by the relevant State, Union Territory, Urban Local Body or participating institution.'
    ],
    documents: [
      'Aadhaar or Aadhaar Virtual ID',
      'Income proof',
      'Bank account details',
      'Address and household details',
      'Land or property documents where applicable',
      'Additional documents required by the selected scheme vertical'
    ],
    officialUrl: 'https://pmay-urban.gov.in/',
    sourceUrl: 'https://pmay-urban.gov.in/uploads/guidelines/Operational-Guidelines-of-PMAY-U-2.pdf',
    sourceName: 'Ministry of Housing and Urban Affairs',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pradhan-mantri-ujjwala-yojana',
    name: 'Pradhan Mantri Ujjwala Yojana (PMUY)',
    authority: 'Ministry of Petroleum and Natural Gas, Government of India',
    category: 'Energy',
    summary: 'A scheme providing deposit-free LPG connections to eligible adult women from poor households to improve access to clean cooking fuel.',
    benefits: 'Eligible beneficiaries receive support for a deposit-free LPG connection and associated connection equipment as specified by the scheme. Applicable refill benefits are subject to current government rules.',
    eligibility: [
      'Applicant must be an adult woman aged 18 years or above.',
      'Applicant should belong to an eligible poor household under the prescribed criteria.',
      'No other LPG connection should exist in the same household.',
      'The applicant must complete the prescribed KYC and household declaration process.'
    ],
    documents: [
      'Applicant Aadhaar details',
      'Know Your Customer form',
      'Ration card or other accepted family-composition document',
      'Aadhaar details of adult family members where required',
      'Bank account details',
      'Address proof where required',
      'Prescribed deprivation declaration'
    ],
    officialUrl: 'https://www.pmuy.gov.in/',
    sourceUrl: 'https://www.pmuy.gov.in/ujjwala2.html',
    sourceName: 'Ministry of Petroleum and Natural Gas',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pradhan-mantri-jan-dhan-yojana',
    name: 'Pradhan Mantri Jan-Dhan Yojana (PMJDY)',
    authority: 'Department of Financial Services, Ministry of Finance',
    category: 'Financial inclusion',
    summary: 'A national financial inclusion programme providing access to basic banking services for households that do not have access to formal banking.',
    benefits: 'Eligible account holders can access a basic savings bank account, RuPay debit card, direct benefit transfers and other facilities. Overdraft and insurance-related benefits are subject to applicable conditions.',
    eligibility: [
      'Individuals who do not have a basic savings bank account can approach a participating bank or banking correspondent.',
      'Account opening and applicable facilities are subject to bank KYC requirements.',
      'Certain additional benefits depend on account operation and scheme-specific conditions.'
    ],
    documents: [
      'Accepted identity and address documents',
      'Aadhaar details where available',
      'Recent photograph',
      'Additional KYC documents if requested by the bank'
    ],
    officialUrl: 'https://www.pmjdy.gov.in/scheme',
    sourceUrl: 'https://www.pmjdy.gov.in/scheme',
    sourceName: 'Department of Financial Services',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pradhan-mantri-jeevan-jyoti-bima-yojana',
    name: 'Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)',
    authority: 'Department of Financial Services, Ministry of Finance',
    category: 'Life insurance',
    summary: 'A one-year renewable life insurance scheme offering life cover to eligible individuals through participating banks and insurance companies.',
    benefits: 'Provides life insurance cover of ₹2 lakh on the death of the insured member, subject to policy terms, exclusions and claim requirements. Premium is payable as notified for the relevant policy year.',
    eligibility: [
      'Eligible bank or post-office account holders within the prescribed joining age range.',
      'Enrolment requires consent and authorisation for premium auto-debit.',
      'Continuation and claim settlement are subject to the current scheme rules and insurance terms.'
    ],
    documents: [
      'Participating bank or post-office account details',
      'Enrolment and auto-debit consent',
      'KYC details as required by the participating institution',
      'Claim documents as required by the insurer'
    ],
    officialUrl: 'https://jansuraksha.gov.in/',
    sourceUrl: 'https://jansuraksha.gov.in/Files/PMJJBY/ENGLISH/FAQ.pdf',
    sourceName: 'Department of Financial Services',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'atal-pension-yojana',
    name: 'Atal Pension Yojana (APY)',
    authority: 'Pension Fund Regulatory and Development Authority, Government of India',
    category: 'Pension',
    summary: 'A voluntary, contribution-based pension scheme designed primarily to support retirement income for eligible subscribers.',
    benefits: 'Eligible subscribers receive a guaranteed minimum monthly pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000 or ₹5,000 after attaining 60 years of age, depending on the selected contribution level and scheme conditions.',
    eligibility: [
      'Indian citizens meeting the prescribed joining-age conditions.',
      'The subscriber must have an eligible savings bank or post-office savings account.',
      'Contribution amount depends on joining age and selected pension amount.',
      'Current tax-related and other enrolment restrictions must be checked before applying.'
    ],
    documents: [
      'Savings bank or post-office account details',
      'Aadhaar details',
      'Mobile number',
      'Nominee and spouse details where applicable',
      'Enrolment and auto-debit authorisation'
    ],
    officialUrl: 'https://jansuraksha.gov.in/',
    sourceUrl: 'https://jansuraksha.gov.in/Files/APY/English/FAQ.pdf',
    sourceName: 'Department of Financial Services',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'mahatma-gandhi-nrega',
    name: 'Mahatma Gandhi National Rural Employment Guarantee Scheme (MGNREGA)',
    authority: 'Ministry of Rural Development, Government of India',
    category: 'Rural employment',
    summary: 'A rights-based rural employment programme that provides a legal guarantee of wage employment to rural households whose adult members volunteer for unskilled manual work.',
    benefits: 'Provides a guarantee of up to 100 days of wage employment per rural household in a financial year, subject to the Act, demand for work and applicable rules.',
    eligibility: [
      'Rural households whose adult members volunteer to undertake unskilled manual work.',
      'The household must register with the local Gram Panchayat.',
      'Job card issuance and work allocation follow the prescribed statutory process.'
    ],
    documents: [
      'Adult household member details',
      'Residence details',
      'Photographs as required for job-card registration',
      'Bank or post-office account details for wage payments'
    ],
    officialUrl: 'https://nrega.nic.in/',
    sourceUrl: 'https://nrega.nic.in/',
    sourceName: 'Ministry of Rural Development',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'day-nrlm',
    name: 'Deendayal Antyodaya Yojana - National Rural Livelihoods Mission (DAY-NRLM)',
    authority: 'Ministry of Rural Development, Government of India',
    category: 'Women and livelihoods',
    summary: 'A rural poverty reduction mission that supports poor rural households through women-led self-help groups, community institutions, financial inclusion and sustainable livelihood activities.',
    benefits: 'Supports the formation and strengthening of self-help groups, financial inclusion, access to institutional credit, skills and livelihood opportunities, subject to programme guidelines.',
    eligibility: [
      'Poor rural households identified through the prescribed participatory identification and community validation process.',
      'Special focus is given to vulnerable and marginalised rural households.',
      'Participation and benefits are facilitated through community institutions and self-help groups.'
    ],
    documents: [
      'Household and residence details',
      'Identity details of group members',
      'Self-help group membership records',
      'Bank account details of the group',
      'Additional records required by the local mission unit'
    ],
    officialUrl: 'https://nrlm.gov.in/',
    sourceUrl: 'https://rural.gov.in/',
    sourceName: 'Ministry of Rural Development',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pm-vishwakarma',
    name: 'PM Vishwakarma Scheme',
    authority: 'Ministry of Micro, Small and Medium Enterprises, Government of India',
    category: 'Skill development and business support',
    summary: 'A Central Sector scheme supporting traditional artisans and craftspeople through formal recognition, skill development, modern tools, credit and market linkages.',
    benefits: 'Eligible artisans may receive a certificate and ID card, skill training with stipend, toolkit incentive, collateral-free enterprise development loans and marketing support, subject to scheme conditions.',
    eligibility: [
      'Self-employed traditional artisans and craftspeople working with hands and tools in one of the 18 notified trades.',
      'Applicant must meet the prescribed minimum age and family-related conditions.',
      'Registration and benefits are subject to multi-stage verification by the designated authorities.',
      'Other scheme-specific loan and government-employment restrictions apply.'
    ],
    documents: [
      'Aadhaar details',
      'Aadhaar-linked mobile number',
      'Bank account details',
      'Ration card or accepted family details',
      'Trade or occupation information',
      'Additional details required during verification'
    ],
    officialUrl: 'https://pmvishwakarma.gov.in/',
    sourceUrl: 'https://dcmsme.gov.in/PMV-Ebook/PMV.pdf',
    sourceName: 'Ministry of Micro, Small and Medium Enterprises',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pm-svanidhi',
    name: 'PM Street Vendor AtmaNirbhar Nidhi (PM SVANidhi)',
    authority: 'Ministry of Housing and Urban Affairs, Government of India',
    category: 'Business and micro-credit',
    summary: 'A Central Sector micro-credit scheme supporting eligible street vendors with working-capital loans to help sustain and grow their businesses.',
    benefits: 'Eligible street vendors can access working-capital loans in progressive tranches of up to ₹15,000, ₹25,000 and ₹50,000, subject to scheme conditions and repayment requirements.',
    eligibility: [
      'Street vendors identified under the scheme and applicable urban local body processes.',
      'Applicants must meet the current vendor identification, certificate or recommendation requirements.',
      'Further loan tranches depend on repayment and other scheme conditions.',
      'Final approval is subject to lender assessment and scheme rules.'
    ],
    documents: [
      'Certificate of Vending or Letter of Recommendation, as applicable',
      'Aadhaar details',
      'Bank account details',
      'Mobile number',
      'Vendor and business details',
      'Any documents requested by the lender or local authority'
    ],
    officialUrl: 'https://pmsvanidhi.mohua.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2289997',
    sourceName: 'Ministry of Housing and Urban Affairs / Press Information Bureau',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  },
  {
    slug: 'pradhan-mantri-samajik-sahayata-yojana',
    name: 'Pradhan Mantri Samajik Sahayata Yojana (formerly NSAP)',
    authority: 'Department of Rural Development, Ministry of Rural Development',
    category: 'Social welfare and pensions',
    summary: 'A national social assistance programme providing pension and family assistance support to eligible vulnerable households under its prescribed components.',
    benefits: 'Provides social assistance through eligible old-age, widow and disability pension components and family benefit support. Amounts and eligibility are governed by the revised scheme guidelines and applicable State or Union Territory provisions.',
    eligibility: [
      'Eligibility depends on the relevant pension or family assistance component.',
      'Applicants must meet the current age, disability, household and other applicable criteria.',
      'The competent government authority verifies applications and determines eligibility.',
      'Applicants should check the latest revised guidelines before relying on a benefit amount.'
    ],
    documents: [
      'Identity and residence details',
      'Age proof where relevant',
      'Disability certificate where relevant',
      'Bank account details',
      'Income or household eligibility documents as prescribed',
      'Other documents required by the relevant State or Union Territory authority'
    ],
    officialUrl: 'https://nsap.nic.in/',
    sourceUrl: 'https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2323266',
    sourceName: 'Ministry of Rural Development / Press Information Bureau',
    verifiedAt: new Date('2026-12-04T00:00:00.000Z'),
    isVerified: true
  }

];

for (const scheme of schemes) {
  await prisma.scheme.upsert({
    where: { slug: scheme.slug },
    update: scheme,
    create: scheme
  });
}

console.log(`Seeded ${schemes.length} government schemes.`);
await prisma.$disconnect();
