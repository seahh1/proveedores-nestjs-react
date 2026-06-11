import { IsString, Length } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class ValidateOtpDto {
  @IsString({ message: i18nValidationMessage('validation.IS_STRING') })
  userId: string;

  @IsString({ message: i18nValidationMessage('validation.IS_STRING') })
  @Length(6, 6, { message: i18nValidationMessage('validation.LENGTH') })
  code: string;
}
