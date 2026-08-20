import React from 'react';
import { CloudSun } from 'lucide-react';

const WeatherBadge = ({ weather }) => {
  if (!weather) return null;
  return (
    <span className="meta-pill weather">
      <CloudSun />
      {weather.temp}&deg;C, {weather.description}
    </span>
  );
};

export default WeatherBadge;
