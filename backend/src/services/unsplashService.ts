import axios from 'axios';

export const fetchDestinationPhotos = async (destination: string): Promise<string[]> => {
  const apiKey = process.env.UNSPLASH_API_KEY;

  if (!apiKey || apiKey === 'mock_key' || apiKey === '') {
    return mockPhotosByDestination(destination);
  }

  try {
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
      destination + ' travel'
    )}&per_page=6&orientation=landscape`;
    
    const response = await axios.get(url, {
      headers: {
        Authorization: `Client-ID ${apiKey}`,
      },
    });

    if (response.data && response.data.results && response.data.results.length > 0) {
      return response.data.results.map((photo: any) => photo.urls.regular);
    }

    return mockPhotosByDestination(destination);
  } catch (error) {
    console.error('[Unsplash Service Error]:', (error as Error).message);
    return mockPhotosByDestination(destination);
  }
};

const mockPhotosByDestination = (destination: string): string[] => {
  const destLower = destination.toLowerCase();

  // Curated premium Unsplash URLs that match categories of destinations
  const beaches = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1473116763269-255448993f36?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80',
  ];

  const mountains = [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1486873249359-2731bd6d67a0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80',
  ];

  const cities = [
    'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=800&q=80',
  ];

  const historical = [
    'https://images.unsplash.com/photo-1508849789987-4e5333c12b78?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
  ];

  if (destLower.includes('goa') || destLower.includes('kerala') || destLower.includes('beach') || destLower.includes('island') || destLower.includes('phuket')) {
    return beaches;
  }
  if (destLower.includes('manali') || destLower.includes('himalaya') || destLower.includes('mountain') || destLower.includes('kashmir') || destLower.includes('leh')) {
    return mountains;
  }
  if (destLower.includes('paris') || destLower.includes('london') || destLower.includes('york') || destLower.includes('tokyo') || destLower.includes('city')) {
    return cities;
  }

  // Fallback combine
  return [
    historical[0],
    beaches[1],
    mountains[2],
    cities[3],
    historical[2],
    beaches[3]
  ];
};
