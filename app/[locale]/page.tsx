import { redirect } from 'next/navigation'

export default function Home({ params }: { params: Promise<{ locale: string }> }) {
  return params.then(({ locale }) => {
    redirect(`/${locale}/dashboard`)
  })
}
