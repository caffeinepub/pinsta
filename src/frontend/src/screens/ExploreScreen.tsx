import { useState } from 'react';
import { useGetExplorePosts, useGetAllUserProfiles } from '../hooks/useQueries';
import ExploreTrendingGrid from '../components/explore/ExploreTrendingGrid';
import ExploreSearch from '../components/explore/ExploreSearch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function ExploreScreen() {
  const { data: posts = [], isLoading: postsLoading } = useGetExplorePosts();
  const { data: profiles = [], isLoading: profilesLoading } = useGetAllUserProfiles();

  return (
    <div className="container max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Explore</h1>

      <Tabs defaultValue="trending" className="w-full">
        <TabsList className="w-full mb-6">
          <TabsTrigger value="trending" className="flex-1">Trending</TabsTrigger>
          <TabsTrigger value="search" className="flex-1">Search</TabsTrigger>
        </TabsList>

        <TabsContent value="trending">
          {postsLoading ? (
            <div className="grid grid-cols-3 gap-1">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-square bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : (
            <ExploreTrendingGrid posts={posts} />
          )}
        </TabsContent>

        <TabsContent value="search">
          <ExploreSearch posts={posts} profiles={profiles} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
