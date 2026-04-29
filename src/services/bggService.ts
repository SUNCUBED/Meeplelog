/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export async function fetchGameInfo(title: string): Promise<{ thumbnail: string | null, bggId: string | null, bggTitle: string | null }> {
  try {
    const response = await fetch(`/api/bgg/thumbnail?title=${encodeURIComponent(title)}`);
    if (!response.ok) throw new Error('BGG fetch failed');
    const data = await response.json();
    return {
      thumbnail: data.thumbnail,
      bggId: data.bggId,
      bggTitle: data.bggTitle
    };
  } catch (error) {
    console.error('Error fetching BGG info:', error);
    return { thumbnail: null, bggId: null, bggTitle: null };
  }
}
