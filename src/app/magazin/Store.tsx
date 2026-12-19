"use client";
import { useEffect, useState } from "react";
type Item = {
	id: string;
	name: string;
	cat: string;
	price: number;
	date: string;
	image?: string;
	url: string;
	links: [string, string][];
};
type Config = {
	site: string;
	categorii: string[];
	promovate: string[];
	ascunse: string[];
};
const host = "https://www.lacepret.ro";
const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "");
const drawings = [
	[
		/Laptop|Monitoare|Televizoare|Electronice/,
		"M8 8h32v24H8z M3 37h42l-4 4H7z M13 13h22v14H13z",
	],
	[
		/Căști/,
		"M7 29V21a17 17 0 0 1 34 0v8 M7 23h7v16H7q-4 0-4-8t4-8 M41 23h-7v16h7q4 0 4-8t-4-8",
	],
	[
		/Tablete|Telefoane/,
		"M12 3h24q3 0 3 3v36q0 3-3 3H12q-3 0-3-3V6q0-3 3-3 M20 39h8 M14 9h20v24H14z",
	],
	[
		/Imprimante/,
		"M13 16V4h22v12 M12 35H4V16h40v19h-8 M12 26h24v18H12z M18 32h12 M18 38h9 M36 21h2",
	],
	[
		/Frigidere|Centrale|Boilere|Congelatoare/,
		"M11 4h26v40H11z M11 28h26 M16 12v9 M16 33v5",
	],
	[
		/cafea/,
		"M5 17h30v7q0 14-15 14T5 24z M35 18q14 0 7 9l-8 3 M4 43h34 M14 12q-5-5 0-9 M24 12q-5-5 0-9",
	],
	[
		/spălat|Uscătoare/,
		"M8 3h32v42H8z M8 12h32 M13 8h5 M24 18a10 10 0 1 0 .1 0",
	],
	[
		/Scule|Unelte/,
		"M4 10h28v14H4z M32 14h6v6h-6 M38 17h7 M10 24v12H7v6h18v-6h-5V24 M10 15h6",
	],
	[
		/condiționat/,
		"M3 8h42v16H3z M9 19h30 M14 29v4q0 6-7 6 M24 29v13 M34 29v4q0 6 7 6",
	],
	[
		/./,
		"M5 14l19-10 19 10v21L24 45 5 35z M5 14l19 10 19-10 M24 24v21 M14 9l19 10v9",
	],
] as const;
function Picture({ p }: { p: Item }) {
	const path = drawings.find(([r]) => r.test(p.cat))?.[1];
	return (
		<div className="sh-pic">
			{p.image?.startsWith("https://images.samsung.com/") ? (
				<img
					loading="lazy"
					referrerPolicy="no-referrer"
					src={p.image}
					alt={p.name}
				/>
			) : (
				<svg
					aria-hidden="true"
					viewBox="0 0 48 48"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinejoin="round"
					strokeLinecap="round"
				>
					<path d={path} />
				</svg>
			)}
			<span>{p.cat}</span>
		</div>
	);
}
export default function Store({ site }: { site: string }) {
	const [items, set] = useState<Item[]>([]),
		[config, configure] = useState<Config>(),
		[failed, fail] = useState(false);
	const [q, search] = useState(""),
		[cat, category] = useState(""),
		[budget, limit] = useState(""),
		[order, sort] = useState(""),
		[shop, merchant] = useState(""),
		[n, show] = useState(24);
	useEffect(() => {
		const params = new URLSearchParams(location.search);
		category(params.get("categorie") || "");
		const controller = new AbortController();
		const get = async (path: string) => {
			const r = await fetch(host + path, {
				credentials: "omit",
				referrerPolicy: "no-referrer",
				signal: controller.signal,
			});
			if (!r.ok) throw Error();
			return r.json();
		};
		Promise.all([get("/vitrina.json"), get("/api/vitrine")])
			.then(([rows, configs]: [Item[], Config[]]) => {
				const c = configs.find((v) => v.site === site);
				if (!c) throw Error();
				configure(c);
				const visible = rows.filter((p) => !c.ascunse.includes(p.id));
				const ranks = new Map<string, number>(),
					seen = new Map<string, number>();
				for (const p of visible) {
					const a = c.promovate.indexOf(p.id),
						b = c.categorii.indexOf(p.cat),
						i = seen.get(p.cat) || 0;
					seen.set(p.cat, i + 1);
					ranks.set(p.id, a >= 0 ? a : 100 + i * 100 + (b < 0 ? 30 : b));
				}
				set(
					visible.sort(
						(a, b) => Number(ranks.get(a.id)) - Number(ranks.get(b.id)),
					),
				);
			})
			.catch(() => {
				if (!controller.signal.aborted) fail(true);
			});
		return () => controller.abort();
	}, [site]);
	const terms = norm(q).trim().split(/\s+/);
	const result = items.filter(
		(p) =>
			(!cat || cat === p.cat) &&
			(!shop || p.links.some(([m]) => m === shop)) &&
			(!budget || p.price <= Number(budget)) &&
			terms.every((w) => norm(p.name + " " + p.cat).includes(w)),
	);
	if (order)
		result.sort((a, b) =>
			order === "az"
				? a.name.localeCompare(b.name, "ro")
				: (a.price - b.price) * (order === "up" ? 1 : -1),
		);
	function choose(c: string) {
		category(c);
		show(24);
		history.replaceState(
			null,
			"",
			location.pathname + (c ? "?categorie=" + encodeURIComponent(c) : ""),
		);
	}
	function reset() {
		search("");
		choose("");
		limit("");
		merchant("");
		sort("");
	}
	return (
		<div className="sh">
			<div className="sh-filters" onChange={() => show(24)}>
				<input
					type="search"
					aria-label="Caută în magazin"
					placeholder="Ce produs cauți?"
					value={q}
					onChange={(e) => search(e.target.value)}
				/>
				<select
					aria-label="Categorie"
					value={cat}
					onChange={(e) => choose(e.target.value)}
				>
					<option value="">Toate categoriile</option>
					{[...new Set(items.map((p) => p.cat))].sort().map((c) => (
						<option key={c}>{c}</option>
					))}
				</select>
				<select
					aria-label="Comerciant"
					value={shop}
					onChange={(e) => merchant(e.target.value)}
				>
					<option value="">Toți comercianții</option>
					{[...new Set(items.flatMap((p) => p.links.map(([m]) => m)))]
						.sort()
						.map((m) => (
							<option key={m}>{m}</option>
						))}
				</select>
				<input
					min="0"
					type="number"
					aria-label="Buget maxim în lei"
					placeholder="Max. lei"
					value={budget}
					onChange={(e) => limit(e.target.value)}
				/>
				<select
					aria-label="Sortare"
					value={order}
					onChange={(e) => sort(e.target.value)}
				>
					<option value="">Selecția noastră</option>
					<option value="up">Preț crescător</option>
					<option value="down">Preț descrescător</option>
					<option value="az">Nume A–Z</option>
				</select>
			</div>
			<div className="sh-tags">
				{config?.categorii.map((c) => (
					<button
						type="button"
						key={c}
						aria-pressed={cat === c}
						onClick={() => choose(cat === c ? "" : c)}
					>
						{c}
					</button>
				))}
				<button type="button" onClick={reset}>
					Resetează filtrele
				</button>
			</div>
			<p role="status">
				{failed
					? "Catalogul nu s-a încărcat."
					: !config
						? "Se încarcă produsele…"
						: result.length
							? result.length.toLocaleString("ro-RO") +
								" produse · Prețuri orientative. Verifică prețul și stocul la comerciant."
							: "Niciun rezultat. Încearcă un buget mai mare sau resetează filtrele."}
			</p>
			{failed && (
				<button type="button" onClick={() => location.reload()}>
					Reîncearcă
				</button>
			)}
			<div className="sh-grid">
				{result.slice(0, n).map((p) => (
					<article key={p.id}>
						<Picture p={p} />
						<h2>{p.name}</h2>
						<strong>
							{p.price.toLocaleString("ro-RO", { minimumFractionDigits: 2 })}{" "}
							lei
						</strong>
						<small>Reper din {p.date}</small>
						{p.links
							.filter(([m]) => !shop || m === shop)
							.map(([m, url]) => (
								<a
									className="sh-buy"
									key={url}
									href={url}
									rel="sponsored nofollow noopener noreferrer"
									target="_blank"
								>
									Vezi la {m} ↗
								</a>
							))}
						<a className="sh-read" href={host + p.url}>
							Analiză pe LaCePreț →
						</a>
					</article>
				))}
			</div>
			{n < result.length && (
				<button type="button" className="sh-more" onClick={() => show(n + 24)}>
					Mai multe produse ↓
				</button>
			)}
		</div>
	);
}
