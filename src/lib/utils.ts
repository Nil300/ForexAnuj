import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Helper function to assign a consistent placeholder image ID based on course ID (UUID).
 * @param courseId The UUID of the course.
 * @returns A string key corresponding to a professional stock photo ID.
 */
export const getCourseImageId = (courseId: string): string => {
  // Simple hash based on the UUID to cycle through a few professional images
  const hash = courseId.charCodeAt(0) + courseId.charCodeAt(courseId.length - 1);
  const imageIds = [
    '1522204532376-5768249f1e67', // Trading desk
    '1590283603299-a9109627255b', // Chart analysis
    '1554224155-672685734410', // Focus/mindset
    '1579621970795-87f172277b95', // Security/shield
  ];
  return imageIds[hash % imageIds.length];
};