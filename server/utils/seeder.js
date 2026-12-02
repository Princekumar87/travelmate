require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Destination = require('../models/Destination');
const Trip = require('../models/Trip');

const destinationsSeed = [
  {
    name: 'Manali & Solang Valley',
    country: 'India',
    category: 'Mountains',
    estimatedBudget: 450,
    bestTimeToVisit: 'October to June',
    description:
      'High-altitude Himalayan town famed for snow-dusted peaks, pine forests, riverside cafes in Old Manali, and paragliding across Solang Valley.',
    images: [
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1593181629936-11c609b8db9b?auto=format&fit=crop&w=1200&q=80',
    ],
    popularAttractions: ['Solang Valley', 'Rohtang Pass', 'Hadimba Devi Temple', 'Old Manali Cafes', 'Jogini Waterfall'],
    coordinates: { lat: 32.2432, lng: 77.1892 },
  },
  {
    name: 'Jaipur – The Pink City',
    country: 'India',
    category: 'Heritage',
    estimatedBudget: 380,
    bestTimeToVisit: 'November to March',
    description:
      'Royal Rajasthani capital blending sandstone palaces, hilltop forts, vibrant bazaars, and warm desert hospitality.',
    images: [
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
    ],
    popularAttractions: ['Amber Fort', 'Hawa Mahal', 'Nahargarh Sunset Point', 'City Palace', 'Johari Bazaar'],
    coordinates: { lat: 26.9124, lng: 75.7873 },
  },
  {
    name: 'Bali & Ubud',
    country: 'Indonesia',
    category: 'Island',
    estimatedBudget: 950,
    bestTimeToVisit: 'April to October',
    description:
      'Emerald terraced rice paddies, cliffside ocean temples, surf breaks in Uluwatu, and wellness retreats in Ubud.',
    images: [
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
    ],
    popularAttractions: ['Tegallalang Rice Terraces', 'Uluwatu Temple', 'Nusa Penida', 'Mount Batur Sunrise', 'Seminyak Beach'],
    coordinates: { lat: -8.5069, lng: 115.2625 },
  },
  {
    name: 'Santorini',
    country: 'Greece',
    category: 'Beaches',
    estimatedBudget: 1650,
    bestTimeToVisit: 'May to October',
    description:
      'Iconic whitewashed cliffside villages overlooking the Aegean caldera, volcanic beaches, and golden-hour sailing.',
    images: [
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80',
    ],
    popularAttractions: ['Oia Sunset Castle', 'Fira to Oia Hike', 'Red Beach', 'Amoudi Bay', 'Caldera Catamaran Cruise'],
    coordinates: { lat: 36.3932, lng: 25.4615 },
  },
  {
    name: 'Kyoto',
    country: 'Japan',
    category: 'Culture',
    estimatedBudget: 1450,
    bestTimeToVisit: 'March to May & October to November',
    description:
      'Centuries-old wooden temples, bamboo groves, lantern-lit Gion alleys, and refined kaiseki dining.',
    images: [
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
    ],
    popularAttractions: ['Fushimi Inari Shrine', 'Arashiyama Bamboo Grove', 'Kinkaku-ji', 'Gion District', 'Kiyomizu-dera'],
    coordinates: { lat: 35.0116, lng: 135.7681 },
  },
  {
    name: 'Interlaken & Swiss Alps',
    country: 'Switzerland',
    category: 'Adventure',
    estimatedBudget: 2100,
    bestTimeToVisit: 'June to September & December to March',
    description:
      'Adventure capital nestled between Lake Thun and Lake Brienz with glacier railways, alpine trails, and skydiving.',
    images: [
      'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
    ],
    popularAttractions: ['Jungfraujoch', 'Harder Kulm', 'Lauterbrunnen Valley', 'Lake Brienz Cruise', 'Grindelwald First'],
    coordinates: { lat: 46.6863, lng: 7.8632 },
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    await Promise.all([User.deleteMany(), Destination.deleteMany(), Trip.deleteMany()]);

    const adminUser = await User.create({
      username: 'rahul_explorer',
      email: 'rahul@travelmate.com',
      password: 'Password123!',
      role: 'admin',
      bio: 'Mountain trekker, photographer & group trip organizer based in Jaipur.',
      travelInterests: ['Mountains', 'Photography', 'Adventure', 'Road Trips'],
      preferredDestinations: ['Manali', 'Bali', 'Kyoto'],
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    });

    const buddyUser = await User.create({
      username: 'priya_wanderlust',
      email: 'priya@travelmate.com',
      password: 'Password123!',
      role: 'user',
      bio: 'Solo traveller turned community trip host. Always hunting for local food and coastal sunrises.',
      travelInterests: ['Beaches', 'Culture', 'Food', 'Heritage'],
      preferredDestinations: ['Santorini', 'Jaipur', 'Bali'],
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    });

    const createdDestinations = await Destination.insertMany(destinationsSeed);
    const futureDate = (daysFromNow) => new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);

    await Trip.create([
      {
        tripTitle: 'Himalayan Snow & Solang Adventure Week',
        destination: createdDestinations[0]._id,
        createdBy: adminUser._id,
        startDate: futureDate(18),
        endDate: futureDate(23),
        budgetPerPerson: 420,
        maxTravellers: 6,
        joinedTravellers: [buddyUser._id],
        description:
          'A balanced 5-day Himalayan escape combining paragliding in Solang, cafe hopping in Old Manali, and a guided snow trek.',
        activities: ['Paragliding', 'Snow Trekking', 'Cafe Hopping', 'Bonfire Night'],
        itinerary: [
          { day: 1, title: 'Arrival & Old Manali Walk', details: 'Check into boutique mountain hostel and evening riverside dinner.' },
          { day: 2, title: 'Solang Valley Adventure', details: 'Paragliding, ziplining, and gondola ride.' },
          { day: 3, title: 'Jogini Waterfall Trek', details: 'Guided forest hike with panoramic valley views.' },
        ],
      },
      {
        tripTitle: 'Royal Forts & Heritage Trails of Jaipur',
        destination: createdDestinations[1]._id,
        createdBy: buddyUser._id,
        startDate: futureDate(12),
        endDate: futureDate(15),
        budgetPerPerson: 340,
        maxTravellers: 8,
        joinedTravellers: [],
        description:
          'Explore Jaipur’s iconic forts at sunrise, taste authentic street food, and catch sunset views from Nahargarh Fort.',
        activities: ['Fort Exploration', 'Street Food Walk', 'Sunrise Photography', 'Bazaar Shopping'],
        itinerary: [
          { day: 1, title: 'Hawa Mahal & Old City Food Tour', details: 'Morning photo walk and heritage breakfast.' },
          { day: 2, title: 'Amber Fort & Nahargarh Sunset', details: 'Full-day fort circuit ending with sunset overlooking the city.' },
        ],
      },
      {
        tripTitle: 'Bali Surf, Temples & Ubud Rice Terraces',
        destination: createdDestinations[2]._id,
        createdBy: adminUser._id,
        startDate: futureDate(32),
        endDate: futureDate(39),
        budgetPerPerson: 890,
        maxTravellers: 6,
        joinedTravellers: [],
        description:
          'Seven days across Ubud and Uluwatu—sunrise hike up Mount Batur, waterfall chasing, and sunset Kecak dance.',
        activities: ['Mount Batur Sunrise', 'Surfing Lessons', 'Temple Hopping', 'Waterfall Swim'],
        itinerary: [
          { day: 1, title: 'Arrival in Ubud', details: 'Welcome dinner overlooking the jungle.' },
          { day: 2, title: 'Tegallalang & Tirta Empul', details: 'Morning rice terrace walk and sacred water temple visit.' },
        ],
      },
    ]);

    console.log('Seed completed! Demo login: rahul@travelmate.com / Password123!');
    process.exit(0);
  } catch (error) {
    console.error('Seeder Error:', error);
    process.exit(1);
  }
};

seedDatabase();
