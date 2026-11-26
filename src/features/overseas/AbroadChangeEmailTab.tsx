import { z } from 'zod';
import { ActionForm, requiredText } from '../../shared/ui/ActionForm';

const schema = z.object({
  nickname: requiredText,
  email: requiredText,
});

export function AbroadChangeEmailTab() {
  return (
    <div>
      <p className="page-title">이메일 변경</p>
      <p className="page-subtitle">
        테스트용으로 유저의 이메일 주소를 강제 변경합니다.
        이미 다른 계정이 사용 중인 이메일로도 변경할 수 있습니다.
      </p>

      <ActionForm
        title="✉️ 이메일 변경"
        buttonLabel="변경"
        variant="reset"
        schema={schema}
        backendPath="/admin/test/abroad/change/email"
        buildParams={(v) => ({ nickname: v.nickname, email: v.email })}
        action="abroad:changeEmail"
        dangerous={false}
      >
        {({ register }) => (
          <>
            <div className="field">
              <label htmlFor="ace_nickname">
                nickname <span className="required">*</span>
              </label>
              <input
                id="ace_nickname"
                type="text"
                placeholder="닉네임 입력"
                autoComplete="off"
                {...register('nickname')}
              />
            </div>
            <div className="field">
              <label htmlFor="ace_email">
                변경할 이메일 <span className="required">*</span>
              </label>
              <input
                id="ace_email"
                type="email"
                placeholder="new@example.com"
                autoComplete="off"
                {...register('email')}
              />
            </div>
          </>
        )}
      </ActionForm>
    </div>
  );
}
