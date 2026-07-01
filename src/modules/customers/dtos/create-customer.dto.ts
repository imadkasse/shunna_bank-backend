import {
  IsDateString,
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class CreateCustomerDto {


  @IsString()
  @IsNotEmpty()
  first_name: string;

  @IsString()
  @IsNotEmpty()
  last_name: string;

  @IsDateString()
  @IsNotEmpty()
  date_of_birth: string;

  @IsString()
  @IsNotEmpty()
  adress: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsNotEmpty()
  stress_address: string;

  @IsString()
  @IsNotEmpty()
  phone_number: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  code_postal: string;
}

export class CustomerResponseDto {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: Date;
  adress: string;
  country: string;
  stress_address: string;
  phone_number: string;
  city: string;
  code_postal: string;
  created_at: Date;
  updated_at: Date;
}
