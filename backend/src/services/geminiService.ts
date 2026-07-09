import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini SDK if API key is present
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'mock_key' || apiKey === '') {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

export interface GenerateTripParams {
  destination: string;
  startDate: Date;
  endDate: Date;
  duration: number;
  budgetLimit: number;
  travelers: string;
  transportation: string;
  dietaryPreference: string;
  hotelType: string;
  adventureLevel: string;
  interests: string[];
  specialRequirements?: string;
}

export const generateTripItinerary = async (params: GenerateTripParams): Promise<any> => {
  const genAI = getGeminiClient();
  
  if (!genAI) {
    console.log(`[Gemini] API Key missing/mocked. Generating mock response for: ${params.destination}`);
    return generateMockTrip(params);
  }

  try {
    // We use gemini-1.5-flash as it is fast and supports JSON/structured output
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
      You are an expert AI Travel Planner and Project Architect.
      Create a highly personalized, complete, and production-quality day-wise travel itinerary for a trip to "${params.destination}".
      
      Trip Details:
      - Duration: ${params.duration} Days (from ${params.startDate.toDateString()} to ${params.endDate.toDateString()})
      - Travelers: ${params.travelers}
      - Total Budget Limit: INR ${params.budgetLimit} (Plan costs accordingly. Stays, food, activities must be affordable within this budget)
      - Preferred Transport: ${params.transportation}
      - Dietary Preference: ${params.dietaryPreference}
      - Hotel Standard: ${params.hotelType}
      - Adventure Appetite: ${params.adventureLevel}
      - Core Interests: ${params.interests.join(', ')}
      ${params.specialRequirements ? `- Special Requirements: ${params.specialRequirements}` : ''}
      
      You must respond with a SINGLE, raw, valid JSON object containing exactly the fields listed below. Do not wrap the output in markdown block ticks like \`\`\`json. Do not include any explanations, warnings, or conversational text.
      
      JSON Schema Structure:
      {
        "itinerary": [
          {
            "day": 1,
            "theme": "Exploration & Arrival",
            "activities": [
              {
                "time": "09:00 AM",
                "activityName": "Name of activity",
                "description": "Engaging description of what to do there",
                "cost": 150,
                "durationMinutes": 120,
                "location": "Specific place name or landmark",
                "googleMapsLink": "https://www.google.com/maps/search/?api=1&query=lat,lng+or+place+name"
              }
            ]
          }
        ],
        "hotels": [
          {
            "name": "Recommended Hotel Name",
            "description": "Why this hotel is recommended based on traveler type and preferences",
            "estimatedCostPerNight": 2500,
            "rating": 4.5,
            "address": "Hotel street address",
            "googleMapsLink": "https://www.google.com/maps/search/?api=1&query=hotel+name",
            "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80"
          }
        ],
        "restaurants": [
          {
            "name": "Restaurant Name",
            "description": "Description of why it fits user preferences (dietary preferences check: ${params.dietaryPreference})",
            "cuisineType": "Cuisine type",
            "priceRange": "$$ or Mid-Range",
            "address": "Restaurant street address",
            "googleMapsLink": "https://www.google.com/maps/search/?api=1&query=restaurant+name"
          }
        ],
        "packingList": ["item 1", "item 2", "item 3"],
        "weatherInfo": {
          "averageTemp": "e.g. 28°C",
          "conditions": "e.g. Sunny with light breeze",
          "rainProbability": "e.g. 10%",
          "tips": "e.g. Wear breathable cotton and carry sunglasses"
        },
        "localTransport": {
          "options": ["TukTuk", "Local Bus", "Scooter Rent"],
          "tips": "Brief advice on local transit pricing and hacks",
          "estimatedDailyCost": 450
        },
        "emergencyContacts": {
          "police": "100",
          "medical": "108",
          "notes": "Emergency numbers and safety pointers for this specific region"
        },
        "budgetBreakdown": {
          "accommodation": 12000,
          "transport": 6000,
          "food": 5000,
          "activities": 4000,
          "misc": 3000,
          "estimatedTotal": 30000
        },
        "travelTips": [
          "Tip 1",
          "Tip 2"
        ]
      }

      CRITICAL RESTRICTION: You must return ONLY the raw JSON string. Do not include prefix/suffix texts, comments or markdown tags.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean potential markdown wrap
    const cleanedJson = responseText
      .replace(/^```json/i, '')
      .replace(/```$/, '')
      .trim();

    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error('[Gemini Service Error]:', error);
    console.log('[Gemini] Real generation failed. Falling back to high-fidelity mock trip data.');
    return generateMockTrip(params);
  }
};

// Generates a mock trip itinerary filled with rich, context-aware information
const generateMockTrip = (params: GenerateTripParams) => {
  const { destination, duration, budgetLimit, dietaryPreference, interests } = params;

  // Day-by-day generator depending on length
  const itinerary = [];
  const themes = [
    'Exploration & Cultural Immersion',
    'Adventure, Thrill and Scenery',
    'Gastronomy & Local Markets',
    'Relaxation, Spa and Scenic Views',
    'Heritage, Architecture and Sunset',
    'Nature Trail & Wilderness',
    'Souvenir Hunting & Farewell Tour'
  ];

  for (let i = 1; i <= duration; i++) {
    const theme = themes[(i - 1) % themes.length];
    itinerary.push({
      day: i,
      theme,
      activities: [
        {
          time: '09:00 AM',
          activityName: `Top Destination Sight in ${destination}`,
          description: `Enjoy a guided tour around the most iconic spots of ${destination}. Capture scenic photos and learn about the local heritage from history experts.`,
          cost: Math.round(budgetLimit * 0.015),
          durationMinutes: 150,
          location: `Central ${destination} Landmark`,
          googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' Landmark')}`
        },
        {
          time: '02:00 PM',
          activityName: `Adventure & Leisure: ${interests[0] || 'Exploring'} session`,
          description: `Embark on a customized activity tailored to your interest in ${interests[0] || 'sightseeing'}. Experience local culture and vibe.`,
          cost: Math.round(budgetLimit * 0.02),
          durationMinutes: 180,
          location: `Popular ${interests[0] || 'Leisure'} Hub, ${destination}`,
          googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' ' + (interests[0] || 'hub'))}`
        },
        {
          time: '07:30 PM',
          activityName: `Evening Stroll & Night Market Visit`,
          description: `Wander through local lanes lit up with lanterns. Taste street treats that match your dietary preference (${dietaryPreference}) and bargain for local arts and crafts.`,
          cost: Math.round(budgetLimit * 0.01),
          durationMinutes: 120,
          location: `Bustling Night Market, ${destination}`,
          googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' Night Market')}`
        }
      ]
    });
  }

  // Calculate budget shares
  const accomShare = Math.round(budgetLimit * 0.4);
  const transShare = Math.round(budgetLimit * 0.2);
  const foodShare = Math.round(budgetLimit * 0.2);
  const actShare = Math.round(budgetLimit * 0.12);
  const miscShare = Math.round(budgetLimit * 0.08);
  const totalEstimated = accomShare + transShare + foodShare + actShare + miscShare;

  return {
    itinerary,
    hotels: [
      {
        name: `The Grand Haven Resort, ${destination}`,
        description: `A highly rated stay offering convenient proximity to landmarks, excellent hospitality, and meals curated for your ${dietaryPreference} dietary preference.`,
        estimatedCostPerNight: Math.round(accomShare / duration),
        rating: 4.8,
        address: `108 Luxury Blvd, ${destination}`,
        googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' Grand Haven Resort')}`,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: `${destination} Heritage Villa`,
        description: `An authentic boutique lodge combining traditional hospitality with contemporary amenities, perfect for ${params.travelers}.`,
        estimatedCostPerNight: Math.round((accomShare / duration) * 0.85),
        rating: 4.5,
        address: `45 Culture Lane, ${destination}`,
        googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' Heritage Villa')}`,
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80'
      }
    ],
    restaurants: [
      {
        name: `The Green Table (${dietaryPreference} Friendly)`,
        description: `Top-rated dining spot in ${destination} offering healthy options and traditional recipes tailored to your culinary choices.`,
        cuisineType: 'Local Fusion & Organic',
        priceRange: '$$ Mid-Range',
        address: `12 Gourmet Street, ${destination}`,
        googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' Green Table')}`
      },
      {
        name: `Spice & Soul Kitchen`,
        description: `An elegant dinner choice with amazing ratings, live local music, and standard vegetarian/vegan alterations.`,
        cuisineType: 'Authentic Indian & Asian',
        priceRange: '$$$ Fine Dining',
        address: `88 Skyview Towers, ${destination}`,
        googleMapsLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination + ' Spice and Soul Kitchen')}`
      }
    ],
    packingList: [
      'Comfortable lightweight travel apparel',
      'Sturdy hiking shoes & sandals',
      'Sunglasses, sunscreen, & wide-brimmed hat',
      'Reusable water bottle & travel adapter',
      'Essential personal toiletries & travel medical kit',
      'Breathable outerwear for air-conditioned transit'
    ],
    weatherInfo: {
      averageTemp: '27°C / 81°F',
      conditions: 'Mostly Sunny / Light Breeze',
      rainProbability: '15%',
      tips: 'Sunscreen and light clothing are recommended. Carry an umbrella just in case of brief afternoon showers.'
    },
    localTransport: {
      options: ['Licensed Cabs / Uber', 'Auto-Rickshaw or Tuk-Tuk', 'Rental Scooter (Requires License)'],
      tips: 'Always agree on the fare beforehand or insist on using the meter. Ride-sharing apps are usually the safest choice.',
      estimatedDailyCost: Math.round(transShare / duration)
    },
    emergencyContacts: {
      police: '100 / 112',
      medical: '102 / 108',
      notes: `Keep digital copies of your passport and visa on your phone. The nearest major hospital is located in central ${destination}.`
    },
    budgetBreakdown: {
      accommodation: accomShare,
      transport: transShare,
      food: foodShare,
      activities: actShare,
      misc: miscShare,
      estimatedTotal: totalEstimated
    },
    travelTips: [
      `Respect local religious customs. Dress modestly when visiting temples or old heritage sites.`,
      `Keep cash handy; many local vendors and transport providers in ${destination} do not accept cards.`,
      `Stay hydrated. Only drink bottled or filtered water during your activities.`,
      `Bargain politely at street markets, usually starting at 50% of the vendor's quoted price.`
    ]
  };
};
