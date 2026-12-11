import { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import PublicProfileClient from './PublicProfileClient';

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, headline, profile_photo_url, username')
    .eq('username', username)
    .single();

  if (!profile) {
    return { title: 'Profile Not Found – recruitment.bd' };
  }

  return {
    title: `${profile.full_name} – recruitment.bd`,
    description: profile.headline || `View ${profile.full_name}'s professional profile on recruitment.bd`,
    openGraph: {
      title: profile.full_name,
      description: profile.headline || '',
      images: profile.profile_photo_url ? [profile.profile_photo_url] : [],
    },
  };
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <PublicProfileClient username={username} />;
}
