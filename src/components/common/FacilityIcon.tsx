import React from 'react';
import {
  BedDouble,
  Droplets,
  Dumbbell,
  Flame,
  Landmark,
  Shirt,
  Snowflake,
  Sofa,
  Sparkles,
  Utensils,
  Wifi,
  Check,
} from 'lucide-react';

interface FacilityIconProps {
  name: string;
  className?: string;
}

export const FacilityIcon: React.FC<FacilityIconProps> = ({ name, className = 'w-5 h-5' }) => {
  const props = { className, strokeWidth: 1.5, 'aria-hidden': true as const };
  switch (name) {
    case 'Snowflake':
      return <Snowflake {...props} />;
    case 'Flame':
      return <Flame {...props} />;
    case 'Droplets':
      return <Droplets {...props} />;
    case 'Utensils':
      return <Utensils {...props} />;
    case 'Sofa':
      return <Sofa {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'Dumbbell':
      return <Dumbbell {...props} />;
    case 'Shirt':
      return <Shirt {...props} />;
    case 'Wifi':
      return <Wifi {...props} />;
    case 'Landmark':
      return <Landmark {...props} />;
    case 'BedDouble':
      return <BedDouble {...props} />;
    default:
      return <Check {...props} />;
  }
};
