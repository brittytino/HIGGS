import { IsEmail, IsString, MinLength, IsEnum, IsOptional } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "John Doe" })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: "securePassword123" })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ enum: ["COMPANY", "STUDENT", "INSTITUTION_ADMIN"] })
  @IsEnum(["COMPANY", "STUDENT", "INSTITUTION_ADMIN"])
  mode: "COMPANY" | "STUDENT" | "INSTITUTION_ADMIN";

  @ApiProperty({ required: false, example: "Acme Corp" })
  @IsOptional()
  @IsString()
  orgName?: string;
}
