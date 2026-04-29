// types/event.ts

export type EventType = {
  _id: string
  eventName: string
  shortName: string
  eventImage: string
  eventCode: string
  regNum: string

  organizer: {
    _id: string
    organizerName: string
    contactPersonName: string
    contactPersonMobile: string
    contactPersonEmail: string
    status: string
    createdAt: string
    updatedAt: string
  }

  department: {
    _id: string
    departmentName: string
    contactPersonName: string
    contactPersonMobile: string
    contactPersonEmail: string
    status: string
    createdAt: string
    updatedAt: string
  }

  groupName: {
    _id: string
    groupName: string
    status: string
    createdAt: string
    updatedAt: string
  }

  venueName: {
    _id: string
    venueName: string
    venueAddress: string
    venueImage: string
    country: string
    state: string
    city: string
    status: string
    distanceFromAirport: string
    distanceFromRailwayStation: string
    nearestMetroStation: string
    createdAt: string
    updatedAt: string
  }

  // ✅ FIXED: use API fields
  startDateTime: string
  endDateTime: string

  country: string
  state: string
  city: string

  eventType: string
  registrationType: string
  currencyType: string
  eventCategory: string

  isEventApp: boolean
  brochureUpload: string

  dynamicStatus: "Upcoming" | "Live" | "Past" | "Cancelled" | "Draft"

  createdAt: string
  updatedAt: string

  // ✅ Optional but useful (API already sends it)
  id?: string
}