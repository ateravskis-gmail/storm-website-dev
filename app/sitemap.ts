import type { MetadataRoute } from 'next'
import { getAllPosts } from '@/lib/blog-posts'
import { listPublishedWebinars } from '@/lib/events-db'
import { siteConfig } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getAllPosts()
  let events: Awaited<ReturnType<typeof listPublishedWebinars>> = []
  try {
    events = await listPublishedWebinars()
  } catch {
    events = []
  }

  return [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteConfig.url}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/events`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...posts.map((post) => ({
      url: `${siteConfig.url}/blog/${post.slug}`,
      lastModified: new Date(post.datePublished),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...events.map((event) => ({
      url: `${siteConfig.url}/events/${event.slug}`,
      lastModified: event.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ]
}
