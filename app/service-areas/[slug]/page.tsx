import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getServiceAreaBySlug, generateStaticServiceAreaParams } from '@/lib/serviceAreas'
import ServiceAreaTemplate from '@/components/service-areas/ServiceAreaTemplate'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return generateStaticServiceAreaParams()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const area = getServiceAreaBySlug(slug)
  if (!area) return {}

  const location = `${area.name}, ${area.state}`
  const title = `Marketing Solutions for Local Businesses in ${location}`
  const description = area.description

  return {
    title,
    description,
    alternates: { canonical: `https://eglmarketing.co/service-areas/${area.slug}` },
    openGraph: {
      images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }],
      title: `${title} | EGL Marketing`,
      description,
      url: `https://eglmarketing.co/service-areas/${area.slug}`,
    },
  }
}

export default async function ServiceAreaPage({ params }: Props) {
  const { slug } = await params
  const area = getServiceAreaBySlug(slug)
  if (!area) notFound()
  return <ServiceAreaTemplate area={area} />
}
