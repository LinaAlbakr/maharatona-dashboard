'use client';

import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import i18n from 'src/locales/i18n';
import { useTranslate } from 'src/locales';
import { fetchCourseCurrentCart } from 'src/actions/courses';
import Iconify from 'src/components/iconify';

type CustomerRow = {
  client_id?: string;
  customer_name?: string;
  phone?: string;
  added_at?: string | Date | null;
};

type Props = {
  open: boolean;
  courseId: string;
  nameEn?: string;
  nameAr?: string;
  onClose: () => void;
};

const bilingualProgramName = (nameEn?: string, nameAr?: string) => {
  const en = String(nameEn || '').trim();
  const ar = String(nameAr || '').trim();
  if (en && ar) return `${en} | ${ar}`;
  return en || ar || '-';
};

const digitsOnly = (value: string) => String(value || '').replace(/\D/g, '');

const whatsappHref = (phone: string) => {
  const digits = digitsOnly(phone);
  return digits ? `https://wa.me/${digits}` : '';
};

const formatAddedAt = (value: string | Date | null | undefined) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  const locale = i18n.language === 'ar' ? 'ar-SA' : 'en-GB';
  return date.toLocaleString(locale, {
    timeZone: 'Asia/Riyadh',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export default function AddedToCartDialog({
  open,
  courseId,
  nameEn,
  nameAr,
  onClose,
}: Readonly<Props>) {
  const { t } = useTranslate();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [currentlyInCart, setCurrentlyInCart] = useState(0);
  const [programNameEn, setProgramNameEn] = useState(nameEn || '');
  const [programNameAr, setProgramNameAr] = useState(nameAr || '');

  useEffect(() => {
    if (!open || !courseId) return undefined;

    let cancelled = false;
    setLoading(true);
    setProgramNameEn(nameEn || '');
    setProgramNameAr(nameAr || '');

    fetchCourseCurrentCart(courseId)
      .then((res) => {
        if (cancelled) return;
        setCustomers(Array.isArray(res?.customers) ? res.customers : []);
        setCurrentlyInCart(Number(res?.currentlyInCart ?? res?.customers?.length ?? 0));
        if (res?.course?.name_en) setProgramNameEn(String(res.course.name_en));
        if (res?.course?.name_ar) setProgramNameAr(String(res.course.name_ar));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, courseId, nameEn, nameAr]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ pr: 6 }}>
        {t('LABEL.ADDED_TO_CART_DETAILS')}
        <IconButton
          aria-label={i18n.language === 'ar' ? 'إغلاق' : 'Close'}
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <Iconify icon="mingcute:close-line" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          {t('LABEL.PROGRAM')}:{' '}
          <Box component="span" sx={{ fontWeight: 700 }}>
            {bilingualProgramName(programNameEn, programNameAr)}
          </Box>
        </Typography>
        <Chip
          label={`${t('LABEL.CURRENTLY_IN_CART')}: ${currentlyInCart}`}
          sx={{
            mb: 2,
            bgcolor: '#E8F5E9',
            color: '#2E7D32',
            fontWeight: 700,
          }}
        />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : customers.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            {t('LABEL.NO_CUSTOMERS_IN_CART')}
          </Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 48 }}>#</TableCell>
                <TableCell>{t('LABEL.CUSTOMER_NAME')}</TableCell>
                <TableCell>{t('LABEL.MOBILE_NUMBER')}</TableCell>
                <TableCell>{t('LABEL.DATE_TIME_ADDED')}</TableCell>
                <TableCell align="center">{t('LABEL.WHATSAPP')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((row, index) => {
                const clientId = String(row.client_id || '');
                const name = row.customer_name || '-';
                const phone = row.phone || '-';
                const wa = whatsappHref(row.phone || '');
                return (
                  <TableRow key={clientId || `${name}-${phone}`}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      {clientId ? (
                        <Link
                          component={RouterLink}
                          href={paths.dashboard.clientDetails(clientId)}
                          underline="hover"
                          sx={{ fontWeight: 700 }}
                        >
                          {name}
                        </Link>
                      ) : (
                        name
                      )}
                    </TableCell>
                    <TableCell>{phone}</TableCell>
                    <TableCell>{formatAddedAt(row.added_at)}</TableCell>
                    <TableCell align="center">
                      {wa ? (
                        <IconButton
                          component="a"
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t('LABEL.WHATSAPP')}
                          sx={{ color: '#25D366' }}
                        >
                          <Iconify icon="logos:whatsapp-icon" width={22} />
                        </IconButton>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
}
