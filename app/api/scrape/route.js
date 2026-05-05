import { NextResponse } from 'next/server';
import { runInstagramScraper, normalizeLeads } from '@/lib/apify';

export async function POST(request) {
    try {
        const { location, limit = 15 } = await request.json();
        const apiKey = process.env.APIFY_TOKEN;

        if (!apiKey) {
            return NextResponse.json({ error: 'Apify API Token not configured on server.' }, { status: 500 });
        }

        if (!location) {
            return NextResponse.json({ error: 'Location is required.' }, { status: 400 });
        }

        const locationSlug = location.toLowerCase().replace(/[\s,]+/g, '');
        const hashtagUrls = [
            `https://www.instagram.com/explore/tags/${locationSlug}smallbusiness/`,
            `https://www.instagram.com/explore/tags/smallbusiness${locationSlug}/`,
            `https://www.instagram.com/explore/tags/${locationSlug}business/`,
        ];

        const rawResults = await runInstagramScraper(apiKey, hashtagUrls, limit);
        const normalizedLeads = normalizeLeads(rawResults, limit);

        if (normalizedLeads.length === 0) {
            return NextResponse.json({
                error: `No businesses found for "${location}". Try a major city name (e.g. "London", "Mumbai", "New York").`
            }, { status: 404 });
        }

        return NextResponse.json({ leads: normalizedLeads });
    } catch (error) {
        console.error('Scrape Error:', error);
        return NextResponse.json({ error: error.message || 'Failed to scrape leads' }, { status: 500 });
    }
}
