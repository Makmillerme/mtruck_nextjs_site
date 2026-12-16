'use client';
import { useMemo, useState } from 'react';
import { SubmitButton } from '@/components/form/Buttons';
import FormContainer from '@/components/form/FormContainer';
import { Card } from '@/components/ui/card';
import RatingInput from '@/components/reviews/RatingInput';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createReviewAction } from '@/utils/actions';
import { useTranslations } from 'next-intl';

function SubmitReview({
  productId,
  authorName,
  authorImageUrl,
}: {
  productId: string;
  authorName: string;
  authorImageUrl: string;
}) {
  const t = useTranslations('Reviews');
  const [isReviewFormVisible, setIsReviewFormVisible] = useState(false);
  const [comment, setComment] = useState('');
  const canSubmit = useMemo(() => comment.trim().length >= 10, [comment]);

  return (
    <div>
      <Button
        size='lg'
        className='capitalize'
        onClick={() => setIsReviewFormVisible((prev) => !prev)}
      >
        {t('leaveReview')}
      </Button>
      {isReviewFormVisible && (
        <Card className='p-8 mt-8'>
          <FormContainer action={createReviewAction}>
            <input type='hidden' name='productId' value={productId} />
            <input type='hidden' name='authorName' value={authorName} />
            <input type='hidden' name='authorImageUrl' value={authorImageUrl} />
            <RatingInput name='rating' labelText={t('rating')} />
            <div className='mb-2'>
              <Label htmlFor='comment' className='capitalize'>
                {t('feedback')}
              </Label>
              <Textarea
                id='comment'
                name='comment'
                rows={5}
                required
                minLength={10}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                className='leading-loose'
              />
            </div>
            <SubmitButton
              className='mt-4 disabled:pointer-events-none disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground disabled:hover:bg-muted'
              disabled={!canSubmit}
            />
          </FormContainer>
        </Card>
      )}
    </div>
  );
}
export default SubmitReview;
