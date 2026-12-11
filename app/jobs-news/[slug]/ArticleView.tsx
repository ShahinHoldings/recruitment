'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

export default function ArticleView({ postId }: { postId: string }) {
  const tracked = useRef<string>();
  useEffect(() => {
    if (tracked.current === postId) return;
    tracked.current = postId;
    void supabase.rpc('increment_blog_view_count', { post_id: postId }).then(({ error }) => {
      if (error) tracked.current = undefined;
    });
  }, [postId]);

  return null;
}
