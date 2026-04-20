import LoginForm from "./LoginForm";

type SearchParams = {
  [key: string]: string | string[] | undefined;
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const rawError = params.error;
  const error = Array.isArray(rawError) ? rawError[0] : rawError;

  return <LoginForm error={error ?? null} />;
}
