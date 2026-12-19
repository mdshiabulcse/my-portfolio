import { Link } from "@/i18n/navigation";

interface Item {
  key: string;
  label: string;
  query: Record<string, string>;
  active: boolean;
}

interface Props {
  label: string;
  pathname: "/projects" | "/blog" | "/research";
  items: Item[];
}

/** Server-rendered filter chips: each chip is a link that sets a query parameter. */
export function FilterChips({ label, pathname, items }: Props) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={{ pathname, query: item.query }}
              className="chip"
              aria-current={item.active ? "true" : undefined}
              scroll={false}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
