export interface IProtoSymbolCatalogEntry {
  id: string;
  label: string;
  atlas: string;
  frame: string;
  color: string;
}

const ATLAS = 'static-symbols';

const royal = (
  id: string,
  label: string,
  frame: string,
): IProtoSymbolCatalogEntry => ({
  id,
  label,
  atlas: ATLAS,
  frame,
  color: '#c9a227',
});

const fruit = (
  id: string,
  label: string,
  frame: string,
  color: string,
): IProtoSymbolCatalogEntry => ({
  id,
  label,
  atlas: ATLAS,
  frame,
  color,
});

export const PROTO_SYMBOL_CATALOG: Record<string, IProtoSymbolCatalogEntry> = {
  A: royal('A', 'Ace', 'Ace'),
  K: royal('K', 'King', 'King'),
  Q: royal('Q', 'Queen', 'Queen'),
  '1': fruit('1', 'Passionfruit', 'Passionfruit', '#7a3d8c'),
  '2': fruit('2', 'Devil Fruit', 'Dragonfruit', '#c43b5a'),
  '4': fruit('4', 'Watermelon', 'Watermelon', '#2f8f4e'),
  '5': fruit('5', 'Pineapple', 'Pineapple', '#d4b42c'),
  S: {
    id: 'S',
    label: 'Scatter',
    atlas: ATLAS,
    frame: 'Scatter',
    color: '#2cb8c9',
  },
  CH5: {
    id: 'CH5',
    label: 'Chilli +5',
    atlas: ATLAS,
    frame: 'Chillie5',
    color: '#e3b341',
  },
  CH10: {
    id: 'CH10',
    label: 'Chilli +10',
    atlas: ATLAS,
    frame: 'Chillie10',
    color: '#d64545',
  },
  CH25: {
    id: 'CH25',
    label: 'Chilli +25',
    atlas: ATLAS,
    frame: 'Chillie15',
    color: '#8a4ec7',
  },
  GA: {
    id: 'GA',
    label: 'Golden Apple',
    atlas: ATLAS,
    frame: 'golden-apple',
    color: '#f0c14b',
  },
  RA: royal('RA', 'Remove Ace', 'Ace'),
  RK: royal('RK', 'Remove King', 'King'),
  RQ: royal('RQ', 'Remove Queen', 'Queen'),
  BH: {
    id: 'BH',
    label: 'Black Hole',
    atlas: ATLAS,
    frame: 'black-hole',
    color: '#3b6fd4',
  },
  MW: {
    id: 'MW',
    label: 'Max Win Wheel',
    atlas: ATLAS,
    frame: 'max-win-wheel',
    color: '#f59e0b',
  },
  BL: {
    id: 'BL',
    label: 'Blank',
    atlas: ATLAS,
    frame: 'crate',
    color: '#8a6a4a',
  },
  J: royal('J', 'Jack', 'Ace'),
  '3': fruit('3', 'Guava', 'Passionfruit', '#9aa3ad'),
  // '6': fruit('6', 'Coconut', 'Coconut', '#9aa3ad'),
  R: {
    id: 'R',
    label: 'Retrigger',
    atlas: ATLAS,
    frame: 'Scatter',
    color: '#9aa3ad',
  },
};

export const getProtoSymbolCatalogEntry = (
  symbolId: string,
): IProtoSymbolCatalogEntry =>
  PROTO_SYMBOL_CATALOG[symbolId] ?? {
    id: symbolId,
    label: symbolId,
    atlas: ATLAS,
    frame: '',
    color: '#6b7280',
  };
