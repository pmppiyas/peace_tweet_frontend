import { redirect } from 'next/navigation';
import { ROUTES } from '@/constants/routes';

export default function CategoriesPage() {
  redirect(ROUTES.HOME);
}
