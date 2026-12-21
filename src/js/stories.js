import typhoonStory from './story/typhoon.js';
import floodStory from './story/flood.js';
import quakeStory from './story/quake.js';
import fireStory from './story/fire.js';
import lockdownStory from './story/lockdown.js';
import { typhoonFilm } from './film/typhoon.js';
import { floodFilm } from './film/flood.js';
import { quakeFilm } from './film/quake.js';
import { fireFilm } from './film/fire.js';
import { lockdownFilm } from './film/lockdown.js';
export const STORIES = [
  {
    id: 'typhoon',
    story: typhoonStory,
    film: typhoonFilm,
    name: 'Bagyong Kulog',
    hazard: 'Typhoon',
    icon: 'cyclone',
    c: '#5a54c9',
    c2: '#37329a',
    short: 'A typhoon is heading to your town. Help your family get ready before it arrives.',
  },
  {
    id: 'flood',
    story: floodStory,
    film: floodFilm,
    name: 'Bagyong Agos',
    hazard: 'Flood',
    icon: 'wave',
    c: '#0f8fa6',
    c2: '#086273',
    short: 'Days of heavy rain, and your house is near a creek. See what happens when the water rises.',
  },
  {
    id: 'quake',
    story: quakeStory,
    film: quakeFilm,
    name: 'The Big Shake',
    hazard: 'Earthquake',
    icon: 'crack',
    c: '#c4661a',
    c2: '#8a4109',
    short: 'It’s a normal Monday at school, until the ground starts to shake.',
  },
  {
    id: 'fire',
    story: fireStory,
    film: fireFilm,
    name: 'Smoke at Night',
    hazard: 'Fire',
    icon: 'flame',
    c: '#e0432b',
    c2: '#9c2413',
    short: 'It’s a quiet Friday night at home, until the smoke alarm starts beeping.',
  },
  {
    id: 'lockdown',
    story: lockdownStory,
    film: lockdownFilm,
    name: 'Lockdown at School',
    hazard: 'Lockdown',
    icon: 'door',
    c: '#5b6f94',
    c2: '#36466a',
    grown: true,
    short: 'The principal calls a lockdown. Listen to your teacher and stay safe together.',
  },
];
