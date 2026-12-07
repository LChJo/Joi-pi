// Only reviewed ordinary text resources may enter the skill context. IDs alone are not trust.
import type { CatalogSkill } from "./wire.ts";

export interface ApprovedSkill {
	id: string;
	files: readonly { path: string; bytes: number; hash: string }[];
}

// Exact B-21 seed bytes, reviewed for ordinary documentation, knowledge and bounded development.
// Custom roots cannot extend this list through skill metadata or model parameters.
export const ordinarySkills: readonly ApprovedSkill[] = [
	{
		id: "architecture/domain-modeling",
		files: [
			{
				path: "ADR-FORMAT.md",
				bytes: 2997,
				hash: "24b894ba6dd5a16e750879be4423718df5ae3d50bf4b00c1ed033f5e1badfc3c",
			},
			{
				path: "GLOSSARY-FORMAT.md",
				bytes: 2476,
				hash: "ad475c5dfb4f5d2562f21f7bcfc9d58c67518c0a51d1599fbb87d08fb8631f32",
			},
			{ path: "SKILL.md", bytes: 4238, hash: "68d8f760492773fc77dfb4a2f9cc2bbfd38dcdb4209dd42c81256c255540a7fb" },
		],
	},
	{
		id: "development/implement",
		files: [
			{ path: "SKILL.md", bytes: 1834, hash: "b600b5b24a2758875433a209eb80ca72efd1d35ac606dcbdcbb38c8d15cd2916" },
		],
	},
	{
		id: "knowledge/handoff",
		files: [
			{ path: "SKILL.md", bytes: 2302, hash: "4a84c9ed641fb75e49fa24c71f79267dff24622e452cddb7761f2d2f2ca40a68" },
		],
	},
];

/** All files, including attachments, must match a reviewed UTF-8 Markdown resource. */
export function approved(skill: CatalogSkill, policy: readonly ApprovedSkill[]): boolean {
	const pin = policy.find((item) => item.id === skill.id);
	return (
		!!pin &&
		skill.files.length === pin.files.length &&
		skill.files.every(
			(f) =>
				f.encoding === "utf8" &&
				f.path.endsWith(".md") &&
				f.bytes > 0 &&
				f.bytes <= 128 * 1024 &&
				pin.files.some((p) => p.path === f.path && p.hash === f.hash && p.bytes === f.bytes),
		)
	);
}
