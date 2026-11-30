const ALC = {
  clinic: {
    name: 'Alder & Paws',
    descriptor: 'Veterinary Hospital',
    address: 'Quezon City, Metro Manila',
    addressLabel: 'Sample clinic location',
    phone: '',
    phoneLabel: 'Clinic phone pending',
    email: 'hello@example.com',
    hours: 'Monday–Saturday, 9:00 AM–6:00 PM',
    hoursNote: 'Sunday closed',
    timezone: 'Asia/Manila',
    timezoneLabel: 'Philippine time (PHT)',
    timeAbbreviation: 'PHT',
    whatsapp: '',
    facebook: '',
    instagram: '',
    mapQuery: 'Quezon City, Metro Manila, Philippines',
    isSample: true,
    startHour: 9,
    endHour: 18,
    closedWeekday: 0
  },
  services: [
    {
      id: 'consultation',
      title: 'General Veterinary Consultation',
      icon: 'steth',
      summary:
        'A nose-to-tail assessment, time to discuss your concerns, and clear next steps for your pet.',
      detail:
        'Bring any medical records and a list of current medicines. We’ll discuss what you’ve noticed at home and tailor the examination to your pet’s age and needs.'
    },
    {
      id: 'vaccination',
      title: 'Pet Vaccination',
      icon: 'vax',
      summary:
        'Personalized vaccination plans based on your pet’s age, lifestyle, and vaccination history.',
      detail:
        'Bring your pet’s vaccination record if you have one. Your veterinarian can talk through which vaccines are appropriate and schedule follow-up doses if needed.'
    },
    {
      id: 'deworming',
      title: 'Deworming',
      icon: 'worm',
      summary:
        'Age-appropriate deworming and follow-up planning for puppies, kittens, and adult pets.',
      detail:
        'Tell your veterinarian about any dewormers your pet has already received. We can discuss whether stool testing is helpful and recommend an appropriate plan.'
    },
    {
      id: 'dental',
      title: 'Dental Care',
      icon: 'tooth',
      summary:
        'Oral examinations and dental care to help address discomfort and keep your pet eating comfortably.',
      detail:
        'Book an oral assessment if you notice bad breath, drooling, or changes in eating. Your veterinarian can explain any findings and discuss cleaning or treatment options.'
    },
    {
      id: 'surgery',
      title: 'Surgery and Surgical Procedures',
      icon: 'surgery',
      summary:
        'Surgical consultations, anesthetic planning, and attentive monitoring through recovery.',
      detail:
        'Your veterinarian will discuss the procedure, preoperative assessment, pain management, and home recovery instructions with you before scheduling.'
    },
    {
      id: 'diagnostics',
      title: 'Laboratory and Diagnostic Testing',
      icon: 'lab',
      summary:
        'Diagnostic evaluation to help your veterinarian investigate changes in your pet’s health.',
      detail:
        'Testing options depend on the examination and your pet’s history. We’ll explain the reason for each recommended test and what the results can tell us.'
    },
    {
      id: 'grooming',
      title: 'Pet Grooming',
      icon: 'groom',
      summary:
        'Gentle bathing, nail care, and coat maintenance tailored to your pet’s comfort.',
      detail:
        'Let the team know in advance about sensitive skin, matting, previous grooming difficulties, or any handling preferences.'
    },
    {
      id: 'parasites',
      title: 'Parasite Prevention and Treatment',
      icon: 'shield',
      summary:
        'Practical protection against fleas, ticks, and other parasites based on your pet’s exposure.',
      detail:
        'Tell your veterinarian about travel, other household pets, and products you already use. We’ll help you choose a plan that fits your household.'
    },
    {
      id: 'emergency',
      title: 'Emergency Veterinary Care',
      icon: 'plus',
      summary:
        'Phone triage for urgent concerns during clinic hours, with referrals when needed.',
      detail:
        'For urgent concerns, call an available veterinary clinic directly so staff can advise you about where to go. This form is designed for routine appointment requests.'
    },
    {
      id: 'wellness',
      title: 'Pet Wellness and Preventive Healthcare',
      icon: 'heart',
      summary:
        'Regular checkups and a preventive plan that evolves with your pet through each life stage.',
      detail:
        'A wellness visit is an opportunity to review weight, mobility, diet, vaccinations, dental health, behavior, and changes you’ve noticed at home.'
    },
    {
      id: 'nutrition',
      title: 'Nutrition Consultation',
      icon: 'bowl',
      summary:
        'Feeding guidance built around your pet’s age, activity, body condition, and health history.',
      detail:
        'Bring the food label or product name, an estimate of daily portions, and a list of regular treats or supplements.'
    },
    {
      id: 'senior',
      title: 'Senior Pet Care',
      icon: 'leaf',
      summary:
        'Thoughtful visits that address changes in mobility, comfort, appetite, and daily routines.',
      detail:
        'Changes can be subtle. Bring a record of changes in drinking, eating, movement, sleep, or behavior so your veterinarian can discuss next steps.'
    }
  ],
  team: [
    {
      id: 'maya',
      name: 'Dr. Maya Santos',
      title: 'Medical Director',
      qualifications: 'DVM · Companion animal medicine',
      expertise: 'Preventive care, internal medicine',
      bio: 'Maya’s approach centers on helping families understand their pet’s health and make informed decisions together.'
    },
    {
      id: 'leo',
      name: 'Dr. Leo Reyes',
      title: 'Associate Veterinarian',
      qualifications: 'DVM · Small animal practice',
      expertise: 'Soft tissue surgery, dentistry',
      bio: 'Leo guides families through procedures, with particular attention to preparation, pain management, and recovery at home.'
    },
    {
      id: 'ina',
      name: 'Dr. Ina Lim',
      title: 'Associate Veterinarian',
      qualifications: 'DVM · Companion animal practice',
      expertise: 'Feline care, nutrition',
      bio: 'Ina takes a gentle, patient approach to visits and enjoys helping families build sustainable wellness routines.'
    }
  ],
  articles: [
    {
      id: 'nutrition',
      category: 'Pet Nutrition',
      date: '2026-11-20',
      title: 'What to bring to a nutrition consultation',
      summary:
        'Bring your pet’s food label, portion sizes, and a list of regular treats.',
      body: 'Start with a few days of notes about what your pet eats, including treats, table food, and supplements. A photo of each label can help your veterinarian identify the exact products. Share any changes you’ve noticed in appetite, digestion, or activity.'
    },
    {
      id: 'vaccines',
      category: 'Vaccination Guides',
      date: '2026-11-13',
      title: 'Getting ready for a vaccination visit',
      summary:
        'Gather vaccination records and tell your vet about your pet’s routine.',
      body: 'Bring any previous vaccination records and tell your veterinarian about travel, boarding, and contact with other animals. Ask which vaccines are recommended for your pet and when the next visit is due.'
    },
    {
      id: 'dental',
      category: 'Dental Health',
      date: '2026-11-06',
      title: 'Small changes worth mentioning at a dental check',
      summary:
        'Talk with your vet about changes in chewing, breath, or eating habits.',
      body: 'Keep a short note of changes you notice, including when they started and whether they happen with certain foods. Your veterinarian can examine your pet’s mouth and talk through a home-care routine that suits their needs.'
    },
    {
      id: 'preventive',
      category: 'Preventive Care',
      date: '2026-10-30',
      title: 'Make the most of a wellness visit',
      summary:
        'Prepare a few notes about your pet’s routines and any recent changes.',
      body: 'Note any changes in food, weight, activity, behavior, or daily routine. Bring a list of medicines and supplements, alongside vaccination and parasite prevention records if you have them.'
    },
    {
      id: 'concerns',
      category: 'Common Pet Health Concerns',
      date: '2026-10-23',
      title: 'Help your vet understand a change at home',
      summary:
        'A short timeline and a video can help explain what you’re seeing.',
      body: 'Write down when the change began, how often it happens, and whether appetite or activity has changed. Describe what you observed in plain language and bring a short video if you were able to capture it safely.'
    }
  ]
};
if (typeof module !== 'undefined') module.exports = ALC;

function clinicClock(at = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ALC.clinic.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(at);
  const value = (type) => parts.find((part) => part.type === type).value;
  return {
    date: value('year') + '-' + value('month') + '-' + value('day'),
    time: value('hour') + ':' + value('minute')
  };
}

function bookingLimit(date) {
  const last = new Date(date + 'T12:00:00Z');
  last.setUTCDate(last.getUTCDate() + 90);
  return last.toISOString().slice(0, 10);
}

function bookingTimes(date, clock = clinicClock()) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < clock.date ||
    date > bookingLimit(clock.date)
  )
    return [];
  const day = new Date(date + 'T12:00:00Z');
  if (
    Number.isNaN(day.getTime()) ||
    day.toISOString().slice(0, 10) !== date ||
    day.getUTCDay() === ALC.clinic.closedWeekday
  )
    return [];

  const slots = [];
  for (let hour = ALC.clinic.startHour; hour < ALC.clinic.endHour; hour += 1) {
    for (const minute of ['00', '30']) {
      const time = String(hour).padStart(2, '0') + ':' + minute;
      if (date !== clock.date || time > clock.time) slots.push(time);
    }
  }
  return slots;
}

if (typeof module !== 'undefined')
  Object.assign(module.exports, { clinicClock, bookingLimit, bookingTimes });
