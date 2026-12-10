import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Tag,
  Lock,
  Sparkles,
  ShieldCheck,
  User,
  Package,
} from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ItemImage } from '../components/ui/ItemImage';
import {
  ItemStatusBadge,
  ReportTypeBadge,
  VerificationStatusBadge,
} from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items, matches, startVerificationForMatch, startDirectVerificationForItem } =
    useAppStore();

  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <EmptyState
        icon={<Package className="h-5 w-5" />}
        title="Item not found"
        description="This report may have been removed or the link is invalid."
        action={
          <Link to="/browse">
            <Button variant="secondary" size="sm">
              Back to Browse Items
            </Button>
          </Link>
        }
      />
    );
  }

  const relatedMatches = matches.filter(
    (m) => m.lostItemId === item.id || m.foundItemId === item.id
  );

  const handleDirectVerify = () => {
    const session = startDirectVerificationForItem(item.id);
    navigate(`/verify?session=${session.id}`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/browse"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse Items
      </Link>

      <Card padding="none" className="overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-[#18181D]">
            <ItemImage
              src={item.imageUrl}
              alt={item.name}
              className="h-72 w-full md:h-full md:min-h-[320px]"
            />
          </div>

          <div className="flex flex-col p-6">
            <div className="flex flex-wrap items-center gap-2">
              <ReportTypeBadge type={item.type} />
              <ItemStatusBadge status={item.status} />
            </div>

            <h2 className="mt-3 text-xl font-semibold tracking-tight text-white">
              {item.name}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              {item.description}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-4 text-sm">
              <div className="flex items-center gap-2.5 text-zinc-300">
                <Tag className="h-4 w-4 text-zinc-500" />
                <dt className="sr-only">Category</dt>
                <dd>{item.category}</dd>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-300">
                <MapPin className="h-4 w-4 text-zinc-500" />
                <dt className="sr-only">Location</dt>
                <dd>{item.location}</dd>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-300">
                <Calendar className="h-4 w-4 text-zinc-500" />
                <dt className="sr-only">Date &amp; Time</dt>
                <dd>{new Date(item.dateTime).toLocaleString()}</dd>
              </div>
              <div className="flex items-center gap-2.5 text-zinc-300">
                <User className="h-4 w-4 text-zinc-500" />
                <dt className="sr-only">Reported By</dt>
                <dd>Logged by {item.reporterName}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-lg border border-white/10 bg-[#0B0B0C] p-3 text-xs text-zinc-400">
              <div className="flex items-center gap-1.5 font-medium text-white">
                <Lock className="h-3.5 w-3.5 text-[#C6F432]" />
                Protected Ownership Details
              </div>
              <p className="mt-1">
                Private contact details and hidden identifying features are withheld from public
                view until ownership is verified.
              </p>
            </div>

            {item.status !== 'recovered' && (
              <div className="mt-5">
                <Button className="w-full" onClick={handleDirectVerify}>
                  <ShieldCheck className="h-4 w-4" />
                  Verify Ownership of This Product
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Related AI Matches */}
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#C6F432]" />
            <h3 className="text-sm font-semibold text-white">
              Candidate AI Matches ({relatedMatches.length})
            </h3>
          </div>
          <Link to="/matches" className="text-xs font-medium text-[#C6F432] hover:underline">
            Open AI Matches
          </Link>
        </div>

        {relatedMatches.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-400">
            No candidate matches have been linked to this item yet. If this is your item, submit
            a corresponding {item.type === 'found' ? 'lost' : 'found'} report to trigger matching.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {relatedMatches.map((match) => {
              const counterpartId =
                match.lostItemId === item.id ? match.foundItemId : match.lostItemId;
              const counterpart = items.find((i) => i.id === counterpartId);

              return (
                <div
                  key={match.id}
                  className="flex flex-col gap-3 rounded-lg border border-white/10 bg-[#0B0B0C] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {counterpart?.name ?? 'Matched Report'}
                      </span>
                      <span className="rounded-md bg-[#C6F432]/15 px-2 py-0.5 text-xs font-semibold text-[#C6F432]">
                        {match.confidence}% confidence
                      </span>
                      <VerificationStatusBadge status={match.verificationStatus} />
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      {match.reasons.join(' • ')}
                    </p>
                  </div>

                  {match.verificationStatus !== 'verified' && (
                    <Button
                      size="sm"
                      onClick={() => {
                        const session = startVerificationForMatch(match.id);
                        navigate(`/verify?session=${session.id}`);
                      }}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {match.verificationStatus === 'unverified'
                        ? 'Start Verification'
                        : 'Continue Verification'}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
