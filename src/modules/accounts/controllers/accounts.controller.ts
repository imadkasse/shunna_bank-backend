import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AccountsService } from '../services/accounts.service';
import { CreateAccountDto } from '../dtos/create-account.dto';
import { UpdateAccountDto } from '../dtos/update-account.dto';
import { ChargeAccountDto } from '../dtos/charge-account.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { CustomerGuard } from 'src/modules/auth/guards/customer.guard';
import { Roles } from 'src/modules/auth/decorators/roles.decorator';
import { AdminGuard } from 'src/modules/auth/guards/admin.guard';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  create(@Body() createAccountDto: CreateAccountDto, @Req() req: any) {
    const userId = req.user.id;
    return this.accountsService.create(createAccountDto, userId);
  }

  @Get()
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findAll() {
    return this.accountsService.findAll();
  }
  @Get('me')
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  findMyAccounts(@Req() req: any) {
    const userId = req.user.id;
    return this.accountsService.findByUserId(userId);
  }

  @Get(':id')
  @Roles('admin', 'customer')
  @UseGuards(JwtAuthGuard, AdminGuard, CustomerGuard)
  findOne(@Param('id') id: string) {
    return this.accountsService.findOne(id);
  }

  @Get('customer/:customerId')
  @Roles('admin', 'customer')
  @UseGuards(JwtAuthGuard, AdminGuard, CustomerGuard)
  findByCustomer(@Param('customerId') customerId: string) {
    return this.accountsService.findByCustomerId(customerId);
  }

  @Patch(':id')
  @Roles('admin', 'customer')
  @UseGuards(JwtAuthGuard, AdminGuard, CustomerGuard)
  update(@Param('id') id: string, @Body() updateAccountDto: UpdateAccountDto) {
    return this.accountsService.update(id, updateAccountDto);
  }

  @Delete(':id')
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  remove(@Param('id') id: string) {
    return this.accountsService.remove(id);
  }

  @Post(':id/charge')
  @Roles('customer', 'admin')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  chargeBalance(
    @Param('id') id: string,
    @Body() chargeAccountDto: ChargeAccountDto,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    const role = req.user.role;
    console.log(role, userId);

    return this.accountsService.chargeBalance(
      id,
      chargeAccountDto.amount,
      userId,
      role,
    );
  }
}
