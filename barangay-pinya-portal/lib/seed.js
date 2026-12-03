'use strict';

// Starter data used the first time the server runs (when data/database.json does not exist yet).
const DEFAULTS = {
  "residents": [
    {
      "id": "res-001",
      "barangayId": "BP-2026-0001",
      "fullName": "Maria Clara Santos",
      "address": "Purok 1, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1994-05-14",
      "civilStatus": "Single",
      "nationality": "Filipino",
      "occupation": "Housewife",
      "contact": "0917-442-8190",
      "familyHistory": "Household Head: Roberto Santos (Father), Elena Santos (Mother). 3 family members residing in Purok 1."
    },
    {
      "id": "res-002",
      "barangayId": "BP-2026-0002",
      "fullName": "Juanito Reyes Mendoza",
      "address": "Purok 3, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1986-11-02",
      "civilStatus": "Married",
      "nationality": "Filipino",
      "occupation": "Self-employed",
      "contact": "0928-619-3304",
      "familyHistory": "Spouse: Maricel Mendoza; Children: Carl Mendoza (12), Sofia Mendoza (8). Long-term resident since 1998."
    },
    {
      "id": "res-003",
      "barangayId": "BP-2026-0003",
      "fullName": "Lourdes Macapagal Buan",
      "address": "Purok 2, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1962-08-21",
      "civilStatus": "Widowed",
      "nationality": "Filipino",
      "occupation": "Housewife",
      "contact": "0950-112-9045",
      "familyHistory": "Senior Citizen member. Residing with daughter Angela Buan in Purok 2."
    },
    {
      "id": "res-004",
      "barangayId": "BP-2026-0004",
      "fullName": "Mark Anthony Villamor",
      "address": "Purok 4, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "2001-02-19",
      "civilStatus": "Single",
      "nationality": "Filipino",
      "occupation": "Vendor",
      "contact": "0961-883-2219",
      "familyHistory": "SK Youth Member. Parents: Danilo Villamor and Teresita Villamor."
    },
    {
      "id": "res-005",
      "barangayId": "BP-2026-0222",
      "fullName": "Lyka Mae Laurenciano Bongalos",
      "address": "Purok 3, Sgt. Ramores Ext. Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "2003-03-09",
      "civilStatus": "Single",
      "nationality": "Filipino",
      "occupation": "Student",
      "contact": "0963-181-7397",
      "familyHistory": "Juan Jose Munoz Bongalos"
    },
    {
      "id": "res-006",
      "barangayId": "BP-2026-0100",
      "fullName": "Marlon Cervantes Delo Santos",
      "address": "Purok 2 Rizal Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1978-05-18",
      "civilStatus": "Married",
      "nationality": "Filipino",
      "occupation": "Driver",
      "contact": "0907-539-8077",
      "familyHistory": "Carmen Delo Santos Martinez"
    },
    {
      "id": "res-007",
      "barangayId": "BP-2026-0204",
      "fullName": "Rovee Galiza Delo Santos Encinas",
      "address": "Purok 2 Rizal Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "2002-11-08",
      "civilStatus": "Single",
      "nationality": "Filipino",
      "occupation": "Student",
      "contact": "0938-290-4490",
      "familyHistory": "Pablo Nunez Delo Santos"
    },
    {
      "id": "res-008",
      "barangayId": "BP-2026-0205",
      "fullName": "Adrian Villaluz Sanchez",
      "address": "Purok 2 Rizal Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "2004-02-07",
      "civilStatus": "Single",
      "nationality": "Filipino",
      "occupation": "Student",
      "contact": "09666-972-9218",
      "familyHistory": "Xavier Sanchez Ruiz"
    },
    {
      "id": "res-009",
      "barangayId": "BP-2026-0206",
      "fullName": "Margie Villafuerte Aloc",
      "address": "Purok 1 Bautista Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "2005-03-25",
      "civilStatus": "Single",
      "nationality": "Filipino",
      "occupation": "Student",
      "contact": "0950-943-7209",
      "familyHistory": "Maria Nieves Cruz"
    },
    {
      "id": "res-00010",
      "barangayId": "BP-2026-0207",
      "fullName": "Edward Kerby Balon Brioso",
      "address": "Purok 1 Bautista Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "2005-06-08",
      "civilStatus": "Single",
      "nationality": "Filipino",
      "occupation": "Student",
      "contact": "0993-896-0449",
      "familyHistory": "Maria Soledad Brioso Jimenez"
    },
    {
      "id": "res-00011",
      "barangayId": "BP-2026-0326",
      "fullName": "Christine Joy Batangoso Ramos",
      "address": "P-3 Sgt. Ramores Ext. Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1993-11-18",
      "civilStatus": "Married",
      "occupation": "Online seller",
      "nationality": "Filipino",
      "contact": "0910-229-1450",
      "familyHistory": "Roberto Ramos"
    },
    {
      "id": "res-00012",
      "barangayId": "BP-2026-0251",
      "fullName": "Lourdes Quilas Madera",
      "address": "P-1 Bautista Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1968-02-11",
      "civilStatus": "Married",
      "occupation": "Teacher",
      "nationality": "Filipino",
      "contact": "0926-999-4551",
      "familyHistory": "Elena Madera"
    },
    {
      "id": "res-00013",
      "barangayId": "BP-2026-0232",
      "fullName": "Franklin Espedido Calzada",
      "address": " P-2 Rizal Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1996-09-20",
      "civilStatus": "Single",
      "occupation": "Self-employed",
      "nationality": "Filipino",
      "contact": "0950-394-2992",
      "familyHistory": "Manuel Calzada"
    },
    {
      "id": "res-00014",
      "barangayId": "BP-2026-0025",
      "fullName": "Jamilah Madlawi Panarigan",
      "address": "P-3 Divisoria Street, Barangay Pinya, Labo Camarines Norte",
      "birthdate": "1992-01-16",
      "civilStatus": "Married",
      "occupation": "Vendor",
      "nationality": "Filipino",
      "contact": "0958-025-3031",
      "familyHistory": "Salma Madlawi"
    },
    {
      "id": "res-00015",
      "barangayId": "BP-2026-1226",
      "fullName": "Aisah Dima-ampao Pangkatan",
      "address": "P-3 Tenorio Ext. Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1992-01-23",
      "civilStatus": "Married",
      "occupation": "Vendor",
      "nationality": "Filipino",
      "contact": "0963-288-4403",
      "familyHistory": "Abraham Pangkatan"
    },
    {
      "id": "res-00016",
      "barangayId": "BP-2026-0230",
      "fullName": "Alfredo Magana Villagracia Jr.",
      "address": "P-1 Baustista Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1976-01-12",
      "civilStatus": "Single",
      "occupation": "Sales Man",
      "nationality": "Filipino",
      "contact": "0970-307-6282",
      "familyHistory": "Alfredo Villagracia Sr."
    },
    {
      "id": "res-00017",
      "barangayId": "BP-2026-0020",
      "fullName": "Rhandy Dasco Abejero",
      "address": "P-2 Lopez Jaena Street, Barangay Pinya, Labo, Camarines Norte",
      "birthdate": "1977-08-18",
      "civilStatus": "Married",
      "occupation": "BPSO",
      "nationality": "Filipino",
      "contact": "0912-717-0224",
      "familyHistory": "Maria Francisca A. Abejoro"
    }
  ],
  "announcements": [
    {
      "id": "ann-1",
      "date": "Aug 12, 2026",
      "title": "Barangay Assembly Meeting",
      "body": "Residents are invited to attend the upcoming barangay assembly at the Barangay Hall. Please check with the office for details."
    },
    {
      "id": "ann-2",
      "date": "Aug 8, 2026",
      "title": "Community Clean-Up Drive",
      "body": "Join the community clean-up initiative across Purok 1 to Purok 7 and help keep Barangay Pinya clean and welcoming."
    },
    {
      "id": "ann-3",
      "date": "Aug 5, 2026",
      "title": "Office Service Reminder",
      "body": "Prepare valid identification and required documents before visiting the barangay office for faster certificate processing."
    }
  ],
  "facilities": [
    {
      "id": "fac-1",
      "name": "Barangay Hall",
      "category": "Meetings and other assemblies",
      "status": "Available",
      "capacity": "100 persons",
      "icon": "🏛️"
    },
    {
      "id": "fac-2",
      "name": "ALS Building",
      "category": "Function hall for community activities",
      "status": "Available",
      "capacity": "50 persons",
      "icon": "🏢"
    },
    {
      "id": "fac-3",
      "name": "Daycare Center",
      "category": "Student enrollments and teacher consultations",
      "status": "Available",
      "capacity": "50 persons",
      "icon": "🏫"
    },
    {
      "id": "fac-4",
      "name": "Healthcare Center",
      "category": "Healthcare appointments on designated days only",
      "status": "Available",
      "capacity": "20 persons",
      "icon": "✚"
    },
    {
      "id": "fac-5",
      "name": "Outpost",
      "category": "CCTV footage checking appointments",
      "status": "Available",
      "capacity": "5–10 persons",
      "icon": "📹"
    }
  ],
  "equipment": [
    {
      "id": "eq-1",
      "name": "Monobloc Chairs",
      "total": 120,
      "available": 105,
      "condition": "Good"
    },
    {
      "id": "eq-2",
      "name": "Folding Tables",
      "total": 20,
      "available": 18,
      "condition": "Good"
    },
    {
      "id": "eq-3",
      "name": "Sound System & Wireless Mic",
      "total": 2,
      "available": 2,
      "condition": "Good"
    },
    {
      "id": "eq-4",
      "name": "Event Tent / Canopy",
      "total": 4,
      "available": 3,
      "condition": "Good"
    },
    {
      "id": "eq-5",
      "name": "Industrial Electric Fans",
      "total": 6,
      "available": 6,
      "condition": "Good"
    }
  ],
  "certHistory": [
    {
      "id": "cert-101",
      "controlNo": "BP-2026-001",
      "residentName": "Maria Clara Santos",
      "docType": "Certificate of Residency",
      "purpose": "Employment Requirement",
      "paperSize": "A4",
      "dateIssued": "2026-10-18",
      "issuedBy": "Barangay Secretary"
    }
  ],
  "resolutions": [
    {
      "id": "res-no-1",
      "resNumber": "Resolution No. 2026-014",
      "title": "Adoption of Digital Resident Profiling & Records Management System for Barangay Pinya",
      "dateApproved": "2026-10-20",
      "status": "Approved"
    },
    {
      "id": "res-no-2",
      "resNumber": "Resolution No. 2026-011",
      "title": "Guidelines on Borrowing Barangay ALS Building Equipment and Community Facilities",
      "dateApproved": "2026-09-15",
      "status": "Approved"
    }
  ],
  "appointments": [
    {
      "id": "app-1",
      "residentName": "Juanito Reyes Mendoza",
      "item": "Equipment: Monobloc Chairs",
      "qty": 25,
      "date": "2026-11-30",
      "purpose": "Purok 3 Family Gathering",
      "status": "Approved"
    }
  ]
};

module.exports = { DEFAULTS };
