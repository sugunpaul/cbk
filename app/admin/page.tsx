import type { Metadata } from "next";
import Link from "next/link";
import { DeleteRecordButton } from "@/components/DeleteRecordButton";
import { requireAdmin } from "@/lib/admin";
import { connectToDatabase } from "@/lib/mongodb";
import { cleanText } from "@/lib/validation";
import { PromiseCardUser } from "@/models/PromiseCardUser";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Registrations", robots: { index: false, follow: false } };

const PAGE_SIZE = 25;
const birthDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
const registeredAt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Rendered on the server for a signed-in admin. There is no JSON endpoint behind it.
export default async function AdminPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const query = cleanText(params.q).slice(0, 60);

  await connectToDatabase();
  const pattern = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = query
    ? { $or: ["fullName", "location"].map((key) => ({ [key]: { $regex: pattern, $options: "i" } })) }
    : {};
  const [total, matches] = await Promise.all([
    PromiseCardUser.countDocuments({}),
    PromiseCardUser.countDocuments(filter),
  ]);

  const pages = Math.max(1, Math.ceil(matches / PAGE_SIZE));
  const requested = Number.parseInt(String(params.page ?? "1"), 10) || 1;
  const page = Math.min(Math.max(requested, 1), pages);
  const rows = await PromiseCardUser.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean();

  const pageHref = (target: number) =>
    `/admin?${new URLSearchParams({ ...(query && { q: query }), page: String(target) })}`;

  return (
    <main className="admin">
      <header>
        <div>
          <h1>Registrations</h1>
          <p>
            <strong>{total.toLocaleString("en-IN")}</strong> in total
            {query && `, ${matches.toLocaleString("en-IN")} matching “${query}”`}
          </p>
        </div>
        <form action={logout}>
          <button type="submit" className="admin-quiet">Sign out</button>
        </form>
      </header>

      <form className="admin-search" role="search" action="/admin">
        <label htmlFor="q">Search by name or location</label>
        <div>
          <input id="q" name="q" type="search" defaultValue={query} maxLength={60} />
          <button type="submit">Search</button>
          {query && <Link href="/admin">Clear</Link>}
        </div>
      </form>

      {rows.length === 0 ? (
        <p className="admin-empty">
          {query ? "No registrations match this search." : "No one has registered yet."}
        </p>
      ) : (
        <div className="admin-table" tabIndex={0} role="region" aria-label="Registrations table">
          <table>
            <thead>
              <tr>
                <th scope="col">Full name</th>
                <th scope="col">Date of birth</th>
                <th scope="col">Location</th>
                <th scope="col">Registered (IST)</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row._id)}>
                  <td>{row.fullName}</td>
                  <td>{birthDate.format(row.dateOfBirth)}</td>
                  <td>{row.location}</td>
                  <td>{registeredAt.format(row.createdAt)}</td>
                  <td><DeleteRecordButton id={String(row._id)} name={row.fullName} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <nav className="admin-pages" aria-label="Pages">
        {page > 1 && <Link href={pageHref(page - 1)}>Previous</Link>}
        <span>Page {page} of {pages}</span>
        {page < pages && <Link href={pageHref(page + 1)}>Next</Link>}
      </nav>
    </main>
  );
}
