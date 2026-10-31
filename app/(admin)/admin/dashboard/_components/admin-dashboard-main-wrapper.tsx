import { Bento } from '@/components/admin/bento';
import { DraftsPanel, RecentPostsPanel } from './blog-panels';
import { deriveDashboardStats, loadDashboardSources } from './dashboard-data';
import DashboardHeader from './dashboard-header';
import JournalPanel from './journal-panel';
import RecentNotesPanel from './recent-notes-panel';
import TopicsPanel from './topics-panel';

const AdminDashboardMainWrapper = async () => {
  const sources = await loadDashboardSources();
  const { categories, notes, notesUnavailable, categoriesUnavailable } =
    sources;
  const { blogsUnavailable } = sources;
  const stats = deriveDashboardStats(sources, new Date());

  return (
    <div>
      <DashboardHeader
        reminder={stats.reminder}
        notesUnavailable={notesUnavailable}
      />

      <Bento>
        <JournalPanel
          journal={stats.journal}
          activity={stats.activity}
          notesUnavailable={notesUnavailable}
          categoriesUnavailable={categoriesUnavailable}
          topicsCovered={stats.topicsCovered}
          categoryCount={categories.length}
          focusCategory={stats.focusCategory}
          completedCount={stats.completedCount}
          draftCount={stats.draftCount}
        />

        <TopicsPanel
          notesUnavailable={notesUnavailable}
          categoriesUnavailable={categoriesUnavailable}
          topicsCovered={stats.topicsCovered}
          categoryCount={categories.length}
          noteCount={notes.length}
          notesByTopic={stats.notesByTopic}
          topicTotal={stats.topicTotal}
        />

        <RecentNotesPanel
          notesUnavailable={notesUnavailable}
          noteCount={notes.length}
          recentNotes={stats.recentNotes}
          blogById={stats.blogById}
          categoryById={stats.categoryById}
        />

        <DraftsPanel blogsUnavailable={blogsUnavailable} drafts={stats.drafts} />

        <RecentPostsPanel
          blogsUnavailable={blogsUnavailable}
          publishedCount={stats.published.length}
          draftCount={stats.drafts.length}
          recentBlogs={stats.recentBlogs}
          categoryById={stats.categoryById}
        />
      </Bento>
    </div>
  );
};

export default AdminDashboardMainWrapper;
