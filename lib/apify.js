import { ApifyClient } from 'apify-client';

async function scrape(client, input) {
    const run = await client.actor('apify/instagram-scraper').call(input);
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    return items;
}

/**
 * Two-step scrape:
 * 1. Scrape hashtag pages → collect unique ownerUsernames from posts
 * 2. Scrape those profile pages → get externalUrl, biography, email, category
 */
export async function runInstagramScraper(token, hashtagUrls, limit) {
    const client = new ApifyClient({ token });

    // Step 1: hashtag posts to discover usernames
    const posts = await scrape(client, {
        directUrls: hashtagUrls,
        resultsType: 'posts',
        resultsLimit: limit * 4,
    });

    // Deduplicate usernames, skip error items
    const seen = new Set();
    const profileUrls = [];
    for (const item of posts) {
        if (item.error) continue;
        const username = item.ownerUsername || item.username;
        if (!username || seen.has(username)) continue;
        seen.add(username);
        profileUrls.push(`https://www.instagram.com/${username}/`);
        if (profileUrls.length >= limit) break;
    }

    if (profileUrls.length === 0) return [];

    // Step 2: scrape profiles to get externalUrl, bio, email, category
    const profiles = await scrape(client, {
        directUrls: profileUrls,
        resultsType: 'details',
        resultsLimit: profileUrls.length,
    });

    return profiles;
}

/**
 * Normalizes profile-level data into business leads.
 * Profile items have: username, fullName, biography, biographyEmail,
 * externalUrl, followersCount, businessCategoryName, locationName
 */
export function normalizeLeads(profiles, limit = 15) {
    return profiles
        .filter(item => !item.error && (item.username || item.ownerUsername))
        .slice(0, limit)
        .map(item => {
            const username = item.username || item.ownerUsername;
            const bio = item.biography || '';
            const email = item.biographyEmail || extractEmail(bio) || 'N/A';
            const website = item.externalUrl || null;

            return {
                id: item.id || Math.random().toString(36).substr(2, 9),
                name: item.fullName || item.ownerFullName || username,
                username,
                url: `https://www.instagram.com/${username}/`,
                email,
                location: item.cityName || item.locationName || 'N/A',
                bio: bio.length > 200 ? bio.substring(0, 200) + '…' : bio,
                category: item.businessCategoryName || 'Small Business',
                followersCount: item.followersCount || null,
                website,
                hasWebsite: !!website,
            };
        });
}

function extractEmail(text) {
    if (!text) return null;
    const match = text.match(/([a-zA-Z0-9._+-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]{2,})/);
    return match ? match[1] : null;
}
