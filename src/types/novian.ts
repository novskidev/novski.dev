export interface NovianLink {
  text: string;
  href: string;
}

export interface NovianPostPreview {
  date?: string;
  title: string;
  href: string;
  image?: string;
  description?: string;
}

export interface NovianSection {
  title: string;
  description: string;
  items: NovianPostPreview[];
}

export interface NovianProject {
  year: string;
  title: string;
  description: string;
  links: NovianLink[];
}
