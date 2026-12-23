import { Check, Copy, QrCode } from 'lucide-react';
import { useState } from 'react';
import { formatVnd } from '../controllers/formatters';
import { VietQrPaymentInfo } from '../models/types';

interface VietQrPaymentCardProps {
  paymentInfo: VietQrPaymentInfo;
  onCopyField: (label: string, value: string) => void;
}

export function VietQrPaymentCard({ paymentInfo, onCopyField }: VietQrPaymentCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [qrLoadFailed, setQrLoadFailed] = useState(false);

  const handleCopy = (key: string, label: string, value: string) => {
    onCopyField(label, value);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  };

  return (
    <div className="rounded-xl border border-[#D6CCBD] bg-[#FAF8F5] p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between border-b border-[#E6DFD3] pb-2.5">
        <div className="flex items-center gap-2">
          <QrCode className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
          <h4 className="text-sm font-semibold text-[#1E293B]">
            Mã QR Thanh Toán (VietQR)
          </h4>
        </div>
        <span className="text-xs font-medium text-[#B45309]">{paymentInfo.bankName}</span>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {/* Dynamic VietQR Image */}
        <div className="flex w-44 shrink-0 flex-col items-center rounded-lg border border-[#E6DFD3] bg-white p-2.5">
          {!qrLoadFailed ? (
            <img
              src={paymentInfo.qrImageUrl}
              alt={`Mã QR chuyển khoản ${paymentInfo.bankName} cho đơn ${paymentInfo.transferContent}`}
              referrerPolicy="no-referrer"
              onError={() => setQrLoadFailed(true)}
              className="aspect-square w-full object-contain"
            />
          ) : (
            <div className="flex aspect-square w-full flex-col items-center justify-center bg-[#F3EFE8] p-3 text-center text-xs text-[#475569]">
              <QrCode className="mb-1.5 h-8 w-8 text-[#B45309]" aria-hidden="true" />
              <span>Không tải được ảnh QR. Vui lòng chuyển khoản theo thông tin bên cạnh.</span>
            </div>
          )}
          <span className="mt-1.5 text-[11px] font-medium text-[#64748B]">
            Quét bằng app ngân hàng
          </span>
        </div>

        {/* Bank Transfer Details with Quick Copy Buttons */}
        <div className="w-full flex-1 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-[#E6DFD3]/70 pb-2">
            <span className="text-[#64748B]">Ngân hàng</span>
            <span className="font-semibold text-[#1E293B]">{paymentInfo.bankName}</span>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-[#E6DFD3]/70 pb-2">
            <span className="text-[#64748B]">Chủ tài khoản</span>
            <span className="font-semibold text-[#1E293B]">{paymentInfo.accountName}</span>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-[#E6DFD3]/70 pb-2">
            <span className="text-[#64748B]">Số tài khoản</span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums font-semibold text-[#1E293B]">
                {paymentInfo.accountNumber}
              </span>
              <button
                type="button"
                onClick={() => handleCopy('account', 'Số tài khoản', paymentInfo.accountNumber)}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#E6DFD3] bg-[#F3EFE8] px-2 text-[11px] font-medium text-[#1E293B] transition-colors hover:border-[#B45309] hover:text-[#B45309]"
              >
                {copiedKey === 'account' ? (
                  <>
                    <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                    <span>Đã chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-[#E6DFD3]/70 pb-2">
            <span className="text-[#64748B]">Số tiền cần chuyển</span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums font-bold text-[#B45309]">
                {formatVnd(paymentInfo.amount)}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleCopy('amount', 'Số tiền cần chuyển', String(paymentInfo.amount))
                }
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#E6DFD3] bg-[#F3EFE8] px-2 text-[11px] font-medium text-[#1E293B] transition-colors hover:border-[#B45309] hover:text-[#B45309]"
              >
                {copiedKey === 'amount' ? (
                  <>
                    <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                    <span>Đã chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#64748B]">Nội dung CK</span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums font-semibold text-[#1E293B]">
                {paymentInfo.transferContent}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleCopy('content', 'Nội dung chuyển khoản', paymentInfo.transferContent)
                }
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#E6DFD3] bg-[#F3EFE8] px-2 text-[11px] font-medium text-[#1E293B] transition-colors hover:border-[#B45309] hover:text-[#B45309]"
              >
                {copiedKey === 'content' ? (
                  <>
                    <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                    <span>Đã chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
