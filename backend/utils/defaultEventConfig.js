const createDefaultLandingPage = (event) => ({
  templateId: 'modern-saas',
  theme: {
    backgroundColor: '#ffffff',
    surfaceColor: '#f8fafc',
    primaryColor: '#4f46e5',
    secondaryColor: '#0f172a',
    textColor: '#0f172a',
    fontFamily: 'Inter',
    buttonStyle: 'solid',
    buttonRadius: 'rounded-lg',
  },
  hero: {
    heading: event.name || 'Untitled Event',
    description: event.description || 'Join us for an unforgettable experience.',
    ctaText: 'Register Now',
    bannerUrl: event.banner || '',
    showLogo: true,
  },
  additionalImages: [],
  sections: [
    {
      id: 'sec-hero',
      type: 'hero',
      title: 'Hero Section',
      enabled: true,
      order: 0,
      data: {
        badge: event.category || 'Featured Event',
        subheading: 'Reserve your free spot today and connect with leaders and peers.',
      },
    },
    {
      id: 'sec-about',
      type: 'about',
      title: 'About the Event',
      enabled: true,
      order: 1,
      data: {
        heading: 'About the Event',
        content:
          event.description ||
          'Discover insights, hands-on sessions, and networking opportunities curated for builders, learners, and innovators.',
      },
    },
    {
      id: 'sec-highlights',
      type: 'highlights',
      title: 'Event Highlights',
      enabled: true,
      order: 2,
      data: {
        heading: 'Why Attend',
        items: [
          {
            title: 'Keynote Sessions',
            description: 'Learn directly from industry experts and thought leaders.',
          },
          {
            title: 'Interactive Workshops',
            description: 'Hands-on deep dives designed for practical takeaways.',
          },
          {
            title: 'Curated Networking',
            description: 'Connect with peers, mentors, and partner organizations.',
          },
        ],
      },
    },
    {
      id: 'sec-schedule',
      type: 'schedule',
      title: 'Event Schedule',
      enabled: true,
      order: 3,
      data: {
        heading: 'Schedule & Agenda',
        items: [
          {
            time: `${event.startTime || '09:30'}`,
            title: 'Check-in & Welcome Keynote',
            speaker: event.organizerDetails?.name || 'Organizing Team',
            description: 'Opening remarks and overview of the day.',
          },
        ],
      },
    },
    {
      id: 'sec-speakers',
      type: 'speakers',
      title: 'Speakers / Guests',
      enabled: true,
      order: 4,
      data: {
        heading: 'Featured Speakers',
        items: [
          {
            name: 'Guest Speaker',
            role: 'Industry Leader',
            company: 'Tech Innovators',
            bio: 'Sharing real-world lessons and practical strategies.',
            avatar: '',
          },
        ],
      },
    },
    {
      id: 'sec-sponsors',
      type: 'sponsors',
      title: 'Sponsors',
      enabled: false,
      order: 5,
      data: {
        heading: 'Our Partners & Sponsors',
        items: [
          {
            name: 'Community Partner',
            tier: 'Gold',
            website: '',
            logo: '',
          },
        ],
      },
    },
    {
      id: 'sec-venue',
      type: 'venue',
      title: 'Venue Details',
      enabled: true,
      order: 6,
      data: {
        heading: 'Venue & Access',
        address: event.venue || 'To be announced',
        instructions:
          event.eventType === 'Online'
            ? 'Joining link will be shared with registered attendees via email.'
            : 'Please bring your registration ID for smooth check-in at the venue.',
      },
    },
    {
      id: 'sec-faqs',
      type: 'faqs',
      title: 'FAQs',
      enabled: true,
      order: 7,
      data: {
        heading: 'Frequently Asked Questions',
        items: [
          {
            question: 'Is registration free?',
            answer: 'Yes, all available passes for this event are completely free.',
          },
          {
            question: 'Will I receive a confirmation?',
            answer: 'Yes, you will receive a unique Registration ID immediately after submitting the form.',
          },
        ],
      },
    },
    {
      id: 'sec-contact',
      type: 'contact',
      title: 'Contact Information',
      enabled: true,
      order: 8,
      data: {
        heading: 'Need Help?',
        organizerName: event.organizerDetails?.name || '',
        email: event.organizerDetails?.email || '',
        phone: event.organizerDetails?.phone || '',
      },
    },
  ],
});

const DEFAULT_FORM_FIELDS = [
  {
    id: 'field_full_name',
    name: 'fullName',
    label: 'Full Name',
    type: 'short_text',
    required: true,
    placeholder: 'Enter your full name',
    options: [],
    order: 0,
    isDefault: true,
  },
  {
    id: 'field_email',
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    placeholder: 'you@example.com',
    options: [],
    order: 1,
    isDefault: true,
  },
  {
    id: 'field_phone',
    name: 'phone',
    label: 'Phone',
    type: 'phone',
    required: true,
    placeholder: '+91 98765 43210',
    options: [],
    order: 2,
    isDefault: true,
  },
  {
    id: 'field_college',
    name: 'college',
    label: 'College / University',
    type: 'short_text',
    required: false,
    placeholder: 'Your college or university',
    options: [],
    order: 3,
    isDefault: true,
  },
  {
    id: 'field_course',
    name: 'course',
    label: 'Course / Branch',
    type: 'short_text',
    required: false,
    placeholder: 'e.g. B.Tech CSE',
    options: [],
    order: 4,
    isDefault: true,
  },
];

const ALL_PRESET_DEFAULT_FIELDS = [
  ...DEFAULT_FORM_FIELDS,
  {
    id: 'field_year_of_study',
    name: 'yearOfStudy',
    label: 'Year of Study',
    type: 'dropdown',
    required: false,
    placeholder: 'Select year',
    options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'Graduated'],
    order: 5,
    isDefault: true,
  },
  {
    id: 'field_company',
    name: 'company',
    label: 'Company',
    type: 'short_text',
    required: false,
    placeholder: 'Current company or organization',
    options: [],
    order: 6,
    isDefault: true,
  },
  {
    id: 'field_designation',
    name: 'designation',
    label: 'Designation',
    type: 'short_text',
    required: false,
    placeholder: 'e.g. Software Engineer',
    options: [],
    order: 7,
    isDefault: true,
  },
  {
    id: 'field_age',
    name: 'age',
    label: 'Age',
    type: 'number',
    required: false,
    placeholder: 'Enter your age',
    options: [],
    order: 8,
    isDefault: true,
  },
  {
    id: 'field_gender',
    name: 'gender',
    label: 'Gender',
    type: 'radio',
    required: false,
    placeholder: '',
    options: ['Male', 'Female', 'Non-binary', 'Prefer not to say'],
    order: 9,
    isDefault: true,
  },
  {
    id: 'field_address',
    name: 'address',
    label: 'Address',
    type: 'long_text',
    required: false,
    placeholder: 'City, State, Country',
    options: [],
    order: 10,
    isDefault: true,
  },
];

module.exports = {
  createDefaultLandingPage,
  DEFAULT_FORM_FIELDS,
  ALL_PRESET_DEFAULT_FIELDS,
};
