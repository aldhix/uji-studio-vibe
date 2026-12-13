import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { TombolTema } from './TombolTema';

const gelap = () => document.documentElement.classList.contains('dark');

it('Gelap memasang kelas dark dan menyimpan pilihan', async () => {
  render(<TombolTema />);
  await userEvent.click(screen.getByRole('button', { name: 'Gelap' }));
  expect(gelap()).toBe(true);
  expect(localStorage.getItem('tema')).toBe('gelap');
});

it('Terang melepas kelas dark', async () => {
  document.documentElement.classList.add('dark');
  render(<TombolTema />);
  await userEvent.click(screen.getByRole('button', { name: 'Terang' }));
  expect(gelap()).toBe(false);
  expect(localStorage.getItem('tema')).toBe('terang');
});

it('pilihan tersimpan dibaca saat tampil ulang', () => {
  localStorage.setItem('tema', 'gelap');
  render(<TombolTema />);
  expect(screen.getByRole('button', { name: 'Gelap' })).toHaveAttribute('aria-pressed', 'true');
});

it('Sistem menghapus pilihan tersimpan', async () => {
  localStorage.setItem('tema', 'gelap');
  render(<TombolTema />);
  await userEvent.click(screen.getByRole('button', { name: 'Sistem' }));
  expect(localStorage.getItem('tema')).toBeNull();
});
