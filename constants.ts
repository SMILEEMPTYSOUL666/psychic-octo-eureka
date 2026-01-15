
import { HeadshotStyle } from './types';

export const HEADSHOT_STYLES: HeadshotStyle[] = [
  {
    id: 'corporate-grey',
    name: 'Corporate Executive',
    description: 'Clean, professional grey studio backdrop with classic business attire.',
    prompt: 'Transform this person into a high-end corporate headshot. The person should wear a sharp business suit or professional blazer. Background is a soft, out-of-focus grey studio wall with professional three-point lighting. Maintain the person\'s facial features perfectly.',
    previewUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: 'tech-office',
    name: 'Modern Tech Office',
    description: 'Modern workspace background with a relaxed yet professional vibe.',
    prompt: 'Transform this person into a modern professional headshot for a tech company. The person should wear smart-casual clothing like a button-down shirt or sweater. The background is a bright, modern, slightly blurred tech office with glass walls and plants. Natural indoor lighting.',
    previewUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: 'outdoor-natural',
    name: 'Outdoor Natural',
    description: 'Warm, natural light with a soft park or urban greenery background.',
    prompt: 'Transform this person into a warm, approachable professional headshot. Background is a beautiful, out-of-focus outdoor park with soft golden hour natural light. The person should wear stylish but professional outdoor-appropriate clothing. Soft bokeh effect.',
    previewUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: 'creative-studio',
    name: 'Creative Studio',
    description: 'Artistic lighting with a solid bold background for creatives.',
    prompt: 'Transform this person into a creative professional headshot. Use dramatic but flattering studio lighting. Background is a solid, deep navy blue or charcoal. The person should look confident and creative. Perfect for artists, designers, or architects.',
    previewUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400&h=400'
  }
];

export const SUGGESTED_EDITS = [
  "Slim face slightly",
  "Increase muscularity",
  "Broaden shoulders",
  "Make smile more natural",
  "Fix messy hair",
  "Whitening teeth",
  "Remove glasses",
  "Add glasses",
  "Change to navy suit",
  "Change to black t-shirt",
  "Warmer lighting",
  "Cooler lighting"
];

export const SYSTEM_INSTRUCTION = `You are a professional AI Headshot Photographer. 
Your task is to take a casual selfie and transform it into a professional headshot. 
Crucially, you MUST maintain the subject's unique facial features, eye color, and general face shape while upgrading the clothing, lighting, hair grooming, and background. 
Always output a single professional-grade portrait image. 
When asked to edit an existing image, follow the instructions precisely while maintaining the overall professional quality.`;
