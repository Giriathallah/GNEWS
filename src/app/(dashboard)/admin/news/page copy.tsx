import { NewsTable } from "@/components/dashboard/adminNewsTable";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default async function NewsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const params = new URLSearchParams(searchParams as Record<string, string>);

  const page =
    typeof searchParams.page === "string" ? parseInt(searchParams.page) : 1;
  const limit =
    typeof searchParams.limit === "string" ? parseInt(searchParams.limit) : 10;
  const search =
    typeof searchParams.search === "string" ? searchParams.search : "";
  const category =
    typeof searchParams.category === "string" ? searchParams.category : "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">News Management</h1>
        <Button asChild>
          <Link href="/admin/news/create">
            <PlusIcon className="mr-2 h-4 w-4" />
            Add New Article
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All News Articles</CardTitle>
        </CardHeader>
        <CardContent>
          <NewsTable
            page={page}
            limit={limit}
            search={search}
            category={category}
          />
        </CardContent>
      </Card>
    </div>
  );
}
