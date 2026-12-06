import React from 'react';
import { Skyscraper } from './Skyscraper';
import { MidRiseOffice } from './MidRiseOffice';
import { CylindricalTower } from './CylindricalTower';
import { ObservatoryDome } from './ObservatoryDome';
import { SmallStudio } from './SmallStudio';
import {
  RocketLaunchpad,
  Lighthouse,
  CentralParkTree,
  SportsCourt,
} from './Landmarks';

export {
  Skyscraper,
  MidRiseOffice,
  CylindricalTower,
  ObservatoryDome,
  SmallStudio,
  RocketLaunchpad,
  Lighthouse,
  CentralParkTree,
  SportsCourt,
};

const ARCHETYPE_COMPONENTS = {
  skyscraper: [Skyscraper, {}],
  midrise: [MidRiseOffice, {}],
  'cylindrical-tall': [CylindricalTower, { variant: 'tall' }],
  'cylindrical-wide': [CylindricalTower, { variant: 'wide' }],
  observatory: [ObservatoryDome, {}],
  'studio-gabled': [SmallStudio, { variant: 'gabled' }],
  pavilion: [SmallStudio, { variant: 'pavilion' }],
  launchpad: [RocketLaunchpad, {}],
  lighthouse: [Lighthouse, {}],
  'park-tree': [CentralParkTree, {}],
};

function resolveVariant(archetype, defaults, variant) {
  if (!variant) return defaults.variant;
  if (archetype === 'pavilion') {
    // Keep pavilion archetype as a modernist pavilion unless explicitly cafe/retail/research/waterfront
    if (variant === 'office') return 'pavilion';
    return variant;
  }
  if (archetype === 'cylindrical-tall' || archetype === 'cylindrical-wide') {
    return defaults.variant;
  }
  return variant;
}

/**
 * Renders the appropriate 3D building component for a given archetype string
 * from CITY_LOCATIONS or DECORATIVE_BUILDINGS (`src/data/portfolioData.js`).
 */
export function BuildingMesh({ archetype, variant, constructionProgress = 1, ...props }) {
  const [Component, defaults] = ARCHETYPE_COMPONENTS[archetype] || [MidRiseOffice, {}];
  const resolvedVariant = resolveVariant(archetype, defaults, variant);
  return React.createElement(Component, {
    ...defaults,
    ...props,
    ...(resolvedVariant ? { variant: resolvedVariant } : {}),
    constructionProgress,
  });
}

/**
 * Non-interactive background city building for DECORATIVE_BUILDINGS.
 * Renders BuildingMesh cleanly with NO hover glow, NO marker pin,
 * NO click handler, NO tooltip, and NO emissive signage.
 */
export function DecorativeBuilding({
  archetype,
  variant,
  position = [0, 0],
  rotation = 0,
  scale = 1,
  constructionProgress = 1,
}) {
  const posX = Array.isArray(position) ? position[0] : 0;
  const posZ = Array.isArray(position)
    ? position.length === 3
      ? position[2]
      : position[1]
    : 0;

  return React.createElement(
    'group',
    {
      position: [posX, 0, posZ],
      rotation: [0, rotation || 0, 0],
      scale: scale || 1,
    },
    React.createElement(BuildingMesh, {
      archetype,
      variant,
      constructionProgress,
      isHovered: false,
      isSelected: false,
      isDecorative: true,
    })
  );
}
