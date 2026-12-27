import Navbar from "@/components/Navbar";
import ProjectRequestsAdmin from "@/components/admin/ProjectRequestsAdmin";

/** Requests sent from the site's own forms. Applications from chefs and extras go through Tally. */
const AdminDashboard = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="site-largeur pb-20 pt-28 lg:pt-32">
      <ProjectRequestsAdmin />
    </main>
  </div>
);

export default AdminDashboard;
