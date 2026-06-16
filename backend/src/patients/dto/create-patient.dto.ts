import { IsEmail, IsString, Matches, MinLength } from 'class-validator'

export class CreatePatientDto {
  @IsString()
  @MinLength(1)
  firstName!: string

  @IsString()
  @MinLength(1)
  lastName!: string

  @IsEmail()
  email!: string

  @IsString()
  @MinLength(5)
  phoneNumber!: string

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'dob must be YYYY-MM-DD' })
  dob!: string
}
