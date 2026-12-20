import Image from "next/image";

type User =
  | {
      name?: string | null | undefined;
      email?: string | null | undefined;
      image?: string | null | undefined;
    }
  | undefined;

type Props = {
  user: User;
  pagetype: string;
};

export default function Card({ user, pagetype }: Props) {
  return (
    <section className="surface flex flex-col items-center gap-3 p-8 text-center">
      {user?.image ? (
        <Image
          className="rounded-full border"
          src={user.image as string}
          width={96}
          height={96}
          alt={user?.name ?? "Profile picture"}
          priority={true}
        />
      ) : null}
      {user?.name ? (
        <p className="text-xl font-semibold">Hello {user.name}!</p>
      ) : null}
      <p className="text-sm text-muted-foreground">{pagetype} page</p>
    </section>
  );
}
