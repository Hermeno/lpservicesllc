import garageDoor from '../assets/photos/blue-siding-black-garage-door.jpg'
import staircase from '../assets/photos/gray-staircase-white-trim.jpg'
import greenDiningRoom from '../assets/photos/green-dining-room-white-wainscoting.jpg'
import navyVanity from '../assets/photos/navy-bathroom-vanity.jpg'
import navyDiningRoom from '../assets/photos/navy-dining-room-tray-ceiling.jpg'
import navyKitchen from '../assets/photos/navy-kitchen-cabinets.jpg'
import bluePorch from '../assets/photos/pale-blue-porch-rocking-chairs.jpg'
import sageKitchen from '../assets/photos/sage-green-kitchen-cabinets.jpg'
import seafoamHouse from '../assets/photos/seafoam-house-picket-fence.jpg'
import frontDoor from '../assets/photos/stained-front-door-white-railings.jpg'
import tealOffice from '../assets/photos/teal-accent-wall-office.jpg'
import tealBungalow from '../assets/photos/teal-bungalow-white-trim.jpg'
import victorianPorch from '../assets/photos/victorian-porch-white-trim.jpg'
import entry from '../assets/photos/white-board-and-batten-entry.jpg'
import whiteFarmhouse from '../assets/photos/white-farmhouse-black-shutters.jpg'
import deck from '../assets/photos/wood-deck-railing.jpg'
import yellowDoor from '../assets/photos/yellow-door-white-casing.jpg'
import yellowLivingRoom from '../assets/photos/yellow-living-room-white-built-ins.jpg'

export const categories = ['Interiors', 'Cabinets', 'Exteriors', 'Doors and decks'] as const

export interface Photo {
  src: ImageMetadata
  category: (typeof categories)[number]
  caption: string
  alt: string
}

// The home page shows the first six.
export const photos: Photo[] = [
  {
    src: tealBungalow,
    category: 'Exteriors',
    caption: 'Teal siding, white trim',
    alt: 'Bungalow with teal lap siding, white trim, and a white front porch railing',
  },
  {
    src: greenDiningRoom,
    category: 'Interiors',
    caption: 'Deep green over white wainscoting',
    alt: 'Empty dining room with deep green walls above white wainscoting and a white tray ceiling',
  },
  {
    src: sageKitchen,
    category: 'Cabinets',
    caption: 'Sage green cabinets',
    alt: 'Kitchen with sage green cabinets, white walls, and a white island top',
  },
  {
    src: frontDoor,
    category: 'Doors and decks',
    caption: 'Stained front door, white railings',
    alt: 'Stained wood front door with white porch railings and gray steps',
  },
  {
    src: navyDiningRoom,
    category: 'Interiors',
    caption: 'Navy walls, white ceiling',
    alt: 'Dining room with navy walls, white wainscoting, and a white tray ceiling',
  },
  {
    src: bluePorch,
    category: 'Exteriors',
    caption: 'Pale blue siding, gray porch floor',
    alt: 'Front porch with pale blue siding, a gray painted floor, and white rocking chairs',
  },
  {
    src: yellowLivingRoom,
    category: 'Interiors',
    caption: 'Warm yellow living room',
    alt: 'Living room with warm yellow walls, white trim, and white built-in shelves',
  },
  {
    src: navyKitchen,
    category: 'Cabinets',
    caption: 'Navy lower cabinets',
    alt: 'Kitchen with navy lower cabinets, brass pulls, and white subway tile',
  },
  {
    src: whiteFarmhouse,
    category: 'Exteriors',
    caption: 'White siding, black shutters',
    alt: 'White farmhouse-style home with black shutters and a white garage door',
  },
  {
    src: staircase,
    category: 'Interiors',
    caption: 'Soft gray walls, white trim',
    alt: 'Two-story entry with soft gray walls, white baseboards, and a white and wood staircase',
  },
  {
    src: deck,
    category: 'Doors and decks',
    caption: 'Wood deck and railing',
    alt: 'Covered wood deck with a matching railing and a white ceiling',
  },
  {
    src: garageDoor,
    category: 'Exteriors',
    caption: 'Blue siding, black garage door',
    alt: 'Black garage door framed in white trim on a house with blue siding',
  },
  {
    src: entry,
    category: 'Interiors',
    caption: 'White board and batten',
    alt: 'Entryway with a white board and batten wall, wood pegs, and a black bench',
  },
  {
    src: navyVanity,
    category: 'Cabinets',
    caption: 'Navy bathroom vanity',
    alt: 'Bathroom vanity painted navy with brass knobs and a white countertop',
  },
  {
    src: seafoamHouse,
    category: 'Exteriors',
    caption: 'Seafoam siding, white porch',
    alt: 'Two-story house with seafoam siding, white porch columns, and a white picket fence',
  },
  {
    src: tealOffice,
    category: 'Interiors',
    caption: 'Teal accent wall',
    alt: 'Home office with one teal accent wall, white trim, and glass French doors',
  },
  {
    src: yellowDoor,
    category: 'Doors and decks',
    caption: 'Yellow door, white casing',
    alt: 'Bright yellow door with a nine-pane window and white casing',
  },
  {
    src: victorianPorch,
    category: 'Exteriors',
    caption: 'Victorian porch trim',
    alt: 'Victorian porch with white turned posts and brackets against red siding',
  },
]
